"use client";

// Kept as the attendance feature's entry point; the implementation is shared
// because leave attachments need the same validation and compression.
export {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_BYTES,
  compressPhotoToDataUrl,
  validatePhotoFile,
} from "@/lib/image";
