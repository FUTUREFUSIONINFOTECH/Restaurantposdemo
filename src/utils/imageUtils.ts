
const imageModules = import.meta.glob(
  '/src/assets/images/*.{png,jpg,jpeg,webp,avif,svg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  }
) as Record<string, string>;

const imageMap: Record<string, string> = {};

Object.entries(imageModules).forEach(([path, url]) => {
  const filename = path.split('/').pop()?.toLowerCase();

  if (filename) {
    imageMap[filename] = url;
  }
});

export function getImageUrl(
  filename?: string | null
): string {
  if (!filename) return '';

  // Preserve external URLs and data URLs
  if (
    filename.startsWith('https://') ||
    filename.startsWith('http://') ||
    filename.startsWith('data:')
  ) {
    return filename;
  }

  const cleanFilename = filename
    .split('/')
    .pop()
    ?.toLowerCase();

  if (!cleanFilename) return '';

  // Vite-managed asset URL
  if (imageMap[cleanFilename]) {
    return imageMap[cleanFilename];
  }

  // Fallback for files copied into dist/src/assets/images
  return `${import.meta.env.BASE_URL}src/assets/images/${encodeURIComponent(cleanFilename)}`;
}
