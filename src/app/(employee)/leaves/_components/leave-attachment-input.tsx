"use client";

import { useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { validatePhotoFile } from "@/lib/image";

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
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;

    const validation = validatePhotoFile(selected);
    if (validation) {
      setError(validation);
      event.target.value = "";
      return;
    }

    setError(null);
    onChange(selected, URL.createObjectURL(selected));
  }

  function handleRemove() {
    if (preview) URL.revokeObjectURL(preview);
    onChange(null, null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        id="leaveAttachment"
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        disabled={disabled}
        onChange={handleSelect}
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
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={handleRemove}
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <HugeiconsIcon
              icon={Delete02Icon}
              strokeWidth={1.8}
              data-icon="inline-start"
            />
            Hapus
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="w-full justify-start border-dashed bg-card"
        >
          <HugeiconsIcon
            icon={Upload01Icon}
            strokeWidth={1.8}
            data-icon="inline-start"
          />
          Pilih gambar
          <span className="ml-auto text-xs font-normal text-muted-foreground">
            JPG/PNG, maks 5 MB
          </span>
        </Button>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
