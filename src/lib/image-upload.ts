import { uploadProfileImage } from "./catalog";
import type { ImgBBUploadResult } from "@/types/catalog";

export const IMAGE_UPLOAD_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";
export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Unsupported image type. Upload a PNG, JPG, WebP or GIF image.";
  }
  if (file.size === 0) {
    return "The selected image is empty. Choose another file.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image is too large. Choose an image that is 5 MB or smaller.";
  }
  return null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Unable to read the selected image."));
    };
    reader.onerror = () => reject(new Error("Unable to read the selected image."));
    reader.readAsDataURL(file);
  });
}

function sanitizeImageName(fileName: string): string {
  return (
    fileName
      .replace(/\.[^.]+$/, "")
      .replace(/[^A-Za-z0-9 _-]/g, "")
      .trim()
      .slice(0, 40) || "profile"
  );
}

export async function uploadImageFile(file: File): Promise<ImgBBUploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }
  const dataUrl = await readFileAsDataUrl(file);
  return uploadProfileImage(dataUrl, sanitizeImageName(file.name));
}
