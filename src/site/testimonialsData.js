// Auto-discovers all spotlight & testimonial images placed inside `src/assets/testimonials/`
// via the `virtual:speaker-wall` Vite plugin (safely handles spaces, parentheses, and accents in both dev & prod).
import rawWallAssets from "virtual:speaker-wall";

// Optional per-file metadata overrides (keyed by exact filename, e.g. "Angela Thomas.jpeg")
export const TESTIMONIAL_OVERRIDES = {};

const GENERIC_FILENAME_PATTERN =
    /^(unknown(\s+speaker)?|img|dsc|dcim|photo|pic|picture|image|whatsapp|screenshot|screen[\s_-]*shot|testimonial|testimonials|feedback|review|card|scan|untitled|file|doc|document|dubai|paris|speaker)([\s_-]*(\d+|image|photo|at|\d{4}).*)?$/i;

export function getInitials(name = "") {
    const cleaned = String(name)
        .replace(/^(dr|prof|mr|mrs|ms|eng)\.?\s+/i, "")
        .trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "✦";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function normalizeSpeakerMatchKey(str = "") {
    return String(str)
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/^(dr|prof|mr|mrs|ms|eng)\.?\s+/i, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function parseFilenameLabel(filename) {
    const withoutExt = filename.replace(/\.[^.]+$/, "").trim();

    // Detect "(2)", "(3)" multi-post suffix
    const multiMatch = withoutExt.match(/\((\d+)\)\s*$/);
    const editionNum = multiMatch ? parseInt(multiMatch[1], 10) : 1;

    const cleaned = withoutExt
        .replace(/\s*\(\d+\)\s*$/, "")
        .replace(/[_]+/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();

    if (!cleaned || /^\d+$/.test(cleaned) || GENERIC_FILENAME_PATTERN.test(cleaned)) {
        return { speakerName: "", hasCustomName: false, editionNum: 1 };
    }

    return { speakerName: cleaned, hasCustomName: true, editionNum };
}

export function getFrontendTestimonials() {
    const entries = Array.isArray(rawWallAssets) ? rawWallAssets : [];

    const parsedItems = entries.map(({ filename, url }, rawIdx) => {
        const safeName = filename || `spotlight-${rawIdx + 1}`;
        const override = TESTIMONIAL_OVERRIDES[safeName] || {};
        const parsed = parseFilenameLabel(safeName);
        const hasCustomName = Boolean(override.speakerName || parsed.hasCustomName);

        const speakerName =
            override.speakerName !== undefined
                ? override.speakerName
                : parsed.hasCustomName
                  ? parsed.speakerName
                  : "Featured Keynote Voice";

        return {
            id: `wall-${rawIdx + 1}-${safeName}`,
            filename: safeName,
            image: url,
            speakerName,
            normKey: hasCustomName ? normalizeSpeakerMatchKey(speakerName) : "",
            initials: hasCustomName ? getInitials(speakerName) : "✦",
            hasCustomName,
            editionNum: parsed.editionNum || 1,
            affiliation: override.affiliation || "Keynote & Featured Speaker",
            country: override.country || "",
            tag: override.tag || "Speaker Spotlight",
            quote: override.quote || "",
            rating: override.rating || 5,
        };
    });

    // Sort named speakers alphabetically (with post #1 before post #2), and unnamed voices cleanly at the end
    parsedItems.sort((a, b) => {
        if (a.hasCustomName !== b.hasCustomName) {
            return a.hasCustomName ? -1 : 1;
        }
        const nameCmp = a.speakerName.localeCompare(b.speakerName, undefined, {
            numeric: true,
            sensitivity: "base",
        });
        if (nameCmp !== 0) return nameCmp;
        return a.editionNum - b.editionNum;
    });

    return parsedItems.map((item, idx) => ({
        ...item,
        index: idx + 1,
    }));
}

export function getUniqueWallSpeakers(items = []) {
    const seen = new Set();
    const names = [];
    for (const item of items) {
        if (item.hasCustomName && !seen.has(item.speakerName.toLowerCase())) {
            seen.add(item.speakerName.toLowerCase());
            names.push(item.speakerName);
        }
    }
    return names;
}
