# Speaker Testimonials Images Folder

Drop all your testimonial images (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) directly into this folder:
`src/assets/testimonials/`

## How it works automatically
- Every image placed in this folder is **automatically discovered** by Vite (`src/site/testimonialsData.js`) and displayed on `/testimonials`—no manual imports or code edits needed!
- **Smart Naming**:
  - If you name a file after a speaker (e.g. `Dr. Ruhi Banerjee.jpg` or `Rachael_Richardson.png`), the speaker's name will automatically appear on their card and be searchable.
  - If your files have generic names (e.g. `1.jpg`, `2.jpg`, `IMG_1024.jpg`, `WhatsApp Image 2026-11-26...jpeg`, `testimonial_05.png`), the site automatically hides the raw filename and displays a clean **Verified Testimonial** badge instead.
- **Recommended Image Size**:
  - Format: `.jpg` or `.webp` (or `.png` for crisp screenshots)
  - Width: `1000px – 1600px` (~150 KB – 600 KB per image) so all ~40 images stay lightweight in Git and load instantaneously.
