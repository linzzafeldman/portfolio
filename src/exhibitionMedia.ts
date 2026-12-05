// Keep the original Hikli selection when discovering newly added photographs.
const files = import.meta.glob<string>([
  './images/exhibitions/*/*',
  '!./images/exhibitions/hikli/{hikli01,nDJqYp7HnYg,wGqxBLOI5l4}.jpg',
  '!**/*.md',
], { eager: true, query: '?url', import: 'default' });

export function exhibitionMedia(folder: string, coverStem: string, firstPhotos: string[] = []) {
  const prefix = './images/exhibitions/' + folder + '/';
  const entries = Object.entries(files)
    .filter(([path]) => path.startsWith(prefix) && /\.(avif|webp|png|jpe?g)$/i.test(path))
    .map(([path, src]) => ({ name: path.slice(prefix.length), src }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
  const cover = entries.find(image => image.name.replace(/\.[^.]+$/, '').toLowerCase() === coverStem.toLowerCase());
  const gallery = entries.filter(image => image !== cover);
  const photos = [
    ...firstPhotos.flatMap(name => gallery.filter(image => image.name === name)),
    ...gallery.filter(image => !firstPhotos.includes(image.name)),
  ];
  return { cover: cover?.src, photos: photos.map(image => image.src) };
}
