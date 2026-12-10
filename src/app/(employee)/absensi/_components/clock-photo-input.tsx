"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Camera01Icon,
  Image01Icon,
  Delete02Icon,
} from "@hugeicons/core-free-icons"
import { useEffect, useId, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PHOTO_BYTES,
  validatePhotoFile,
} from "@/features/attendance/lib/photo"

/**
 * Photo picker for the Clock In / Clock Out sheet with explicit Camera and
 * Gallery sources: on mobile, "Kamera" opens the device camera
 * (`capture="environment"`) while "Galeri" opens the file picker.
 */
export function ClockPhotoInput({
  value,
  onChange,
  onError,
  error,
  disabled = false,
}: {
  value: File | null
  onChange: (file: File | null) => void
  onError?: (message: string | null) => void
  error?: string
  disabled?: boolean
}) {
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const hintId = useId()
  const errorId = useId()

  // Keep the object URL in sync with the selected file.
  useEffect(() => {
    if (!value) {
      setPreviewUrl(null)
      return
    }

    const url = URL.createObjectURL(value)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  function selectFile(file: File | undefined) {
    if (!file) return

    const validationError = validatePhotoFile(file)
    if (validationError) {
      onError?.(validationError)
      onChange(null)
      return
    }

    onError?.(null)
    onChange(file)
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    selectFile(event.target.files?.[0])
    event.target.value = ""
  }

  function clearFile() {
    onChange(null)
    onError?.(null)
  }

  return (
    <div className="space-y-2">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png"
        capture="environment"
        className="sr-only"
        aria-label="Ambil foto dengan kamera"
        disabled={disabled}
        onChange={handleInputChange}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        aria-label="Pilih foto dari galeri"
        disabled={disabled}
        onChange={handleInputChange}
      />

      {!value ? (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => cameraInputRef.current?.click()}
            className="h-auto flex-col gap-2 rounded-2xl border-dashed py-5"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <HugeiconsIcon icon={Camera01Icon} size={22} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-medium">Kamera</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => galleryInputRef.current?.click()}
            className="h-auto flex-col gap-2 rounded-2xl border-dashed py-5"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <HugeiconsIcon icon={Image01Icon} size={22} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-medium">Galeri</span>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="relative aspect-[4/3] bg-muted">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Pratinjau foto absensi"
                className="size-full object-cover"
              />
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{value.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(value.size)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => galleryInputRef.current?.click()}
            >
              Ganti
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={clearFile}
            >
              <HugeiconsIcon
                icon={Delete02Icon}
                strokeWidth={1.8}
                data-icon="inline-start"
              />
              Hapus
            </Button>
          </div>
        </div>
      )}

      {!value && (
        <p id={hintId} className="text-xs text-muted-foreground">
          JPG atau PNG · maksimal {formatFileSize(MAX_PHOTO_BYTES)}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className={cn("text-sm text-destructive")}>
          {error}
        </p>
      )}
    </div>
  )
}
