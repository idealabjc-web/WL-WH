import { supabase } from "../supabaseClient";

const GALLERY_CACHE_TTL_MS = 5 * 60 * 1000;
const galleryCache = new Map();

function invalidateGalleryCache(eventSlug) {
  if (!eventSlug) {
    galleryCache.clear();
    return;
  }
  const clean = eventSlug.replace(/-series$/, "").toLowerCase();
  galleryCache.delete(clean);
  galleryCache.delete("__all__");
}

/**
 * Compresses large photos client-side before uploading to Supabase Storage
 * to dramatically reduce storage size and CDN egress (often 85-95% smaller).
 */
async function compressImageForUpload(file, maxDimension = 1600, quality = 0.82) {
  if (!file || !file.type?.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }
  // Skip already-tiny files (< 180 KB)
  if (file.size < 180 * 1024) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) return resolve(file);
            const baseName = file.name.replace(/\.[^.]+$/, "");
            const ext = blob.type === "image/webp" ? "webp" : "jpg";
            resolve(new File([blob], `${baseName}.${ext}`, { type: blob.type }));
          },
          "image/webp",
          quality
        );
      } catch {
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Fetch gallery items for a given event, with 5-minute in-memory caching to reduce DB egress
 */
export async function fetchGalleryItems(eventSlug, { forceRefresh = false } = {}) {
  const cacheKey = eventSlug ? eventSlug.replace(/-series$/, "").toLowerCase() : "__all__";
  if (!forceRefresh) {
    const cached = galleryCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < GALLERY_CACHE_TTL_MS) {
      return { success: true, data: cached.data };
    }
  }

  try {
    let query = supabase
      .from("gallery")
      .select("id, event_slug, category, media_type, url, storage_path, filename, caption, file_size, created_at")
      .order("created_at", { ascending: false });

    if (eventSlug) {
      const clean = eventSlug.replace(/-series$/, "").toLowerCase();
      if (clean === "dubai") {
        query = query.or("event_slug.eq.dubai,event_slug.eq.dubai-series,event_slug.is.null");
      } else {
        query = query.or(`event_slug.eq.${clean},event_slug.eq.${clean}-series`);
      }
    }

    const { data, error } = await query;
    if (error) {
      console.error("Error fetching gallery items:", error);
      return { success: false, error: error.message, data: [] };
    }
    const rows = data || [];
    galleryCache.set(cacheKey, { ts: Date.now(), data: rows });
    return { success: true, data: rows };
  } catch (err) {
    console.error("Unexpected error in fetchGalleryItems:", err);
    return { success: false, error: err.message, data: [] };
  }
}

/**
 * Upload a single media file to Supabase storage bucket `conference-gallery`
 * and insert the record into `gallery` table.
 */
export async function uploadGalleryMedia({
  file,
  eventSlug = "dubai",
  category = "day1", // 'day1' | 'day2' | 'day3' | 'tour' | 'other'
  mediaType = "photo", // 'photo' | 'video'
  caption = "",
  userEmail = "",
  onProgress = null,
}) {
  try {
    // Compress photos client-side to cut storage & egress by ~85-95%
    const uploadFile = mediaType === "photo" ? await compressImageForUpload(file) : file;

    // Generate safe unique storage path
    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const cleanName = uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${eventSlug}/${category}/${timestamp}_${randomSuffix}_${cleanName}`;

    // 1. Upload to storage bucket with 1-year browser cache (immutable unique filename)
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("conference-gallery")
      .upload(storagePath, uploadFile, {
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      throw uploadError;
    }

    // 2. Get Public URL
    const { data: publicUrlData } = supabase.storage
      .from("conference-gallery")
      .getPublicUrl(storagePath);

    const publicUrl = publicUrlData?.publicUrl || "";

    // 3. Insert metadata row into `gallery` table
    const { data: insertData, error: insertError } = await supabase
      .from("gallery")
      .insert([
        {
          event_slug: eventSlug,
          category,
          media_type: mediaType,
          url: publicUrl,
          storage_path: storagePath,
          filename: file.name,
          caption: caption || file.name,
          file_size: uploadFile.size,
          uploaded_by: userEmail,
        },
      ])
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    invalidateGalleryCache(eventSlug);
    return { success: true, data: insertData };
  } catch (err) {
    console.error("Failed to upload gallery media:", err);
    return { success: false, error: err.message || "Upload failed" };
  }
}

/**
 * Delete a media item from storage and database
 */
export async function deleteGalleryMedia(id, storagePath) {
  try {
    // 1. Delete from storage if storagePath exists
    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from("conference-gallery")
        .remove([storagePath]);

      if (storageError) {
        console.warn("Storage deletion warning:", storageError.message);
      }
    }

    // 2. Delete database record
    const { error: dbError } = await supabase
      .from("gallery")
      .delete()
      .eq("id", id);

    if (dbError) throw dbError;

    invalidateGalleryCache();
    return { success: true };
  } catch (err) {
    console.error("Error deleting gallery item:", err);
    return { success: false, error: err.message };
  }
}
