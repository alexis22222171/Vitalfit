export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MIN_IMAGE_SIDE = 64;

export function validateImageBlob(blob) {
  if (!(blob instanceof Blob)) return { valid: false, reason: "Image invalide." };
  if (!blob.type.startsWith("image/")) return { valid: false, reason: "Le fichier choisi n'est pas une image." };
  if (blob.size <= 0 || blob.size > MAX_IMAGE_BYTES) return { valid: false, reason: "Image trop volumineuse (maximum 20 Mo)." };
  return { valid: true, reason: null };
}

export function validateImageDimensions(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < MIN_IMAGE_SIDE || height < MIN_IMAGE_SIDE) {
    return { valid: false, reason: "Image trop petite pour être analysée (64 px minimum)." };
  }
  return { valid: true, reason: null };
}
