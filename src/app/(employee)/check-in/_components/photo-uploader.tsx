"use client";

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Camera01Icon,
  Delete02Icon,
  Image01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons"
import { useEffect, useId, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn, formatFileSize } from "@/lib/utils"
import {
  MAX_PHOTO_BYTES,
  validatePhotoFile,
} from "@/features/attendance/lib/photo"

export function PhotoUploader({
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
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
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

  function handleDrop(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    setIsDragging(false)
    if (disabled) return
    selectFile(event.dataTransfer.files?.[0])
  }

  function clearFile() {
    onChange(null)
    onError?.(null)
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        aria-label="Pilih foto check-in"
        disabled={disabled}
        onChange={handleInputChange}
      />

      {!value ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          aria-describedby={`${hintId}${error ? ` ${errorId}` : ""}`}
          className={cn(
            "group flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-muted/30 px-6 py-10 text-center transition-colors",
            "hover:border-primary/50 hover:bg-primary/5 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none",
            isDragging && "border-primary bg-primary/10",
            error && "border-destructive/60 bg-destructive/5",
            disabled && "pointer-events-none opacity-60",
          )}
        >
          <span className="flex size-12 items-center justify-center rounded-2xl bg-card text-primary shadow-sm ring-1 ring-border transition-transform group-hover:-translate-y-0.5">
            <HugeiconsIcon icon={Camera01Icon} size={24} strokeWidth={1.7} />
          </span>
          <span className="space-y-1">
            <span className="block text-sm font-medium">
              Pilih foto atau seret ke sini
            </span>
            <span
              id={hintId}
              className="block text-xs text-muted-foreground"
            >
              JPG atau PNG · maksimal {formatFileSize(MAX_PHOTO_BYTES)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2.5 py-1 text-xs font-medium text-foreground shadow-sm ring-1 ring-border">
            <HugeiconsIcon icon={Upload01Icon} size={14} strokeWidth={1.8} />
            Telusuri file
          </span>
        </button>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="relative aspect-[16/9] bg-muted">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Pratinjau foto check-in"
                className="size-full object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <HugeiconsIcon icon={Image01Icon} size={32} strokeWidth={1.6} />
              </div>
            )}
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
              onClick={() => inputRef.current?.click()}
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

      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
