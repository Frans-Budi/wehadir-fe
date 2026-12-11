"use client";

/**
 * Shared client-side image helpers. Mock-only stand-ins for the backend's
 * upload pipeline: validate, resize, flatten, strip metadata, re-encode.
 */

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const ALLOWED_PHOTO_MIME_TYPES = ["image/jpeg", "image/png"] as const

export function validatePhotoFile(file: File): string | null {
  if (!ALLOWED_PHOTO_MIME_TYPES.includes(file.type as (typeof ALLOWED_PHOTO_MIME_TYPES)[number])) {
    return "Gunakan foto JPG atau PNG."
  }

  if (file.size > MAX_PHOTO_BYTES) {
    return "Ukuran foto maksimal 5 MB."
  }

  return null
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("Foto tidak dapat dibaca."))
    reader.readAsDataURL(file)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Foto tidak dapat diproses."))
    image.src = source
  })
}

/**
 * Mock-only replacement for the backend's sharp pipeline: resize, flatten,
 * strip metadata, and re-encode as JPEG. The real API stores a private object
 * and hands out signed URLs.
 */
export async function compressPhotoToDataUrl(
  file: File,
  maxDimension = 1280,
  quality = 0.75,
): Promise<string> {
  const source = await readFileAsDataUrl(file)

  try {
    const image = await loadImage(source)
    const scale = Math.min(1, maxDimension / Math.max(image.width, image.height))
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (!context) return source

    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, width, height)
    context.drawImage(image, 0, 0, width, height)

    return canvas.toDataURL("image/jpeg", quality)
  } catch {
    return source
  }
}
