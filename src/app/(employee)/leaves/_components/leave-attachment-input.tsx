"use client";

import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Camera01Icon,
  Delete02Icon,
  Image01Icon,
  ImageUpload01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { useIsCoarsePointer, useIsMobile } from "@/hooks/use-mobile";
import { validatePhotoFile } from "@/lib/image";
import { CameraCaptureDialog } from "@/components/shared/camera-capture-dialog";

export function LeaveAttachmentInput({
  file,
  preview,
  onChange,
  disabled,
}: {
  file: File | null;
  preview: string | null;
  onChange: (file: File | null, preview: string | null) => void;
  disabled?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const isCoarsePointer = useIsCoarsePointer();
  const useNativePicker = isMobile || isCoarsePointer;

  function acceptFile(selected: File) {
    const validation = validatePhotoFile(selected);
    if (validation) {
      setError(validation);
      return;
    }

    setError(null);
    onChange(selected, URL.createObjectURL(selected));
  }

  function handleGalleryChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (selected) acceptFile(selected);
  }

  function handleRemove() {
    if (preview) URL.revokeObjectURL(preview);
    onChange(null, null);
    setError(null);
  }

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        aria-label={
          useNativePicker ? "Unggah foto dokumen pendukung" : "Pilih gambar dari galeri"
        }
        disabled={disabled}
        onChange={handleGalleryChange}
      />

      {preview && file ? (
        <div className="flex items-center gap-3 rounded-xl border bg-card p-2">
          <img
            src={preview}
            alt="Pratinjau dokumen pendukung"
            className="size-14 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {Math.max(1, Math.round(file.size / 1024))} KB
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
            >
              Ganti
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={handleRemove}
              className="text-muted-foreground hover:text-destructive"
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
      ) : useNativePicker ? (
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          className="h-auto w-full flex-col gap-2 rounded-2xl border-dashed py-5"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <HugeiconsIcon icon={ImageUpload01Icon} size={20} strokeWidth={1.8} />
          </span>
          <span className="text-sm font-medium">Unggah Foto</span>
          <span className="text-xs font-normal text-muted-foreground">
            Ambil dari kamera atau galeri
          </span>
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => setCameraOpen(true)}
            className="h-auto flex-col gap-2 rounded-2xl border-dashed py-4"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <HugeiconsIcon icon={Camera01Icon} size={20} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-medium">Kamera</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="h-auto flex-col gap-2 rounded-2xl border-dashed py-4"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <HugeiconsIcon icon={Image01Icon} size={20} strokeWidth={1.8} />
            </span>
            <span className="text-sm font-medium">Galeri</span>
          </Button>
        </div>
      )}

      {!file && (
        <p className="text-xs text-muted-foreground">JPG/PNG, maks 5 MB</p>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}

      <CameraCaptureDialog
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onCapture={acceptFile}
        onFallbackToGallery={() => fileInputRef.current?.click()}
      />
    </div>
  );
}
