export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;
export const PROFILE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function profilePhotoError(file) {
  if (!file) return "Choose a photo to preview.";
  if (!PROFILE_PHOTO_TYPES.includes(file.type)) return "Choose a JPG, PNG, or WebP image.";
  if (file.size > MAX_PROFILE_PHOTO_BYTES) return "Choose an image smaller than 5 MB.";
  if (file.size === 0) return "Choose a nonempty image.";
  return null;
}
