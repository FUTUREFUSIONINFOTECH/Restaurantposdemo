
/**
 * Centralized image resolver for Restaurant POS.
 * Supports Vite assets and GitHub Pages deployment.
 */

const imageModules = import.meta.glob(
  '../assets/images/*.{png,jpg,jpeg,webp,avif,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
) as Record<string, string>;

const imageMap: Record<string, string> = {};

for (const [path, url] of Object.entries(imageModules)) {
  const filename = path.split('/').pop()?.toLowerCase();

  if (filename) {
    imageMap[filename] = url;
  }
}

export function getImageUrl(
  image?: string | null
): string {
  if (!image) return '';

  const value = image.trim();

  if (!value) return '';

  // Preserve external and browser-generated image URLs
  if (/^(https?:\/\/|data:|blob:)/i.test(value)) {
    return value;
  }

  // Extract filename
  let filename = value.split('?')[0].split('#')[0];

  filename = filename.split('/').pop() || '';

  try {
    filename = decodeURIComponent(filename);
  } catch {
    // Keep original filename if decoding fails
  }

  const normalizedFilename = filename.toLowerCase();

  if (!normalizedFilename) return '';

  // Use Vite-managed image URL
  if (imageMap[normalizedFilename]) {
    return imageMap[normalizedFilename];
  }

  // Fallback for copied source assets
  return (
    `${import.meta.env.BASE_URL}src/assets/images/` +
    encodeURIComponent(filename)
  );
}
