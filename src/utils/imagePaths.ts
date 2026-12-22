const base = import.meta.env.BASE_URL;

export interface AlbumPhoto {
  id: number;
  url: string;
  thumbUrl: string;
  downloadUrl: string;
  alt: string;
}

const stripImagesPrefix = (path: string) => path.replace(/^\/?images\//, '');

export const toWebpUrl = (relativeImagePath: string): string => {
  const clean = stripImagesPrefix(relativeImagePath);
  const webp = clean.replace(/\.(jpe?g|png)$/i, '.webp');
  return `${base}images/webp/${webp}`;
};

export const toThumbUrl = (relativeImagePath: string): string => {
  const clean = stripImagesPrefix(relativeImagePath);
  const webp = clean.replace(/\.(jpe?g|png)$/i, '.webp');
  return `${base}images/thumbs/${webp}`;
};

export const toOriginalUrl = (relativeImagePath: string): string => {
  const clean = stripImagesPrefix(relativeImagePath);
  return `${base}images/${clean}`;
};

export const createAlbumPhoto = (
  id: number,
  relativeImagePath: string,
  alt: string
): AlbumPhoto => ({
  id,
  url: toWebpUrl(relativeImagePath),
  thumbUrl: toThumbUrl(relativeImagePath),
  downloadUrl: toOriginalUrl(relativeImagePath),
  alt,
});
