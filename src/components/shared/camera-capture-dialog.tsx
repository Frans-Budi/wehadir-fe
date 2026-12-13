"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Camera01Icon, Image01Icon, SwitchCameraIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

function getCameraErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";

  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Akses kamera ditolak. Izinkan kamera pada pengaturan browser, lalu coba lagi.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "Kamera tidak ditemukan di perangkat ini. Gunakan Galeri untuk memilih gambar.";
    case "NotReadableError":
      return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut atau gunakan Galeri.";
    default:
      return "Kamera tidak dapat dibuka. Gunakan Galeri untuk memilih gambar.";
  }
}

export function CameraCaptureDialog({
  open,
  onOpenChange,
  onCapture,
  onFallbackToGallery,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
  onFallbackToGallery: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  const attachVideo = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (node && streamRef.current) {
      node.srcObject = streamRef.current;
      void node.play().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      // Every capture session starts on the rear camera again.
      setFacingMode("environment");
      return;
    }

    let cancelled = false;
    setReady(false);
    setError(null);

    async function startCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Browser ini tidak mendukung kamera. Gunakan Galeri untuk memilih gambar.");
        return;
      }

      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (!cancelled) {
          setHasMultipleCameras(
            devices.filter((device) => device.kind === "videoinput").length > 1,
          );
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
      } catch (cameraError) {
        if (!cancelled) setError(getCameraErrorMessage(cameraError));
      }
    }

    void startCamera();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [open, facingMode]);

  function toggleFacingMode() {
    setFacingMode((mode) => (mode === "environment" ? "user" : "environment"));
  }

  async function handleCapture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");

    if (!context) {
      setError("Gambar gagal diambil. Coba lagi atau gunakan Galeri.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.9);
    });

    if (!blob) {
      setError("Gambar gagal diambil. Coba lagi atau gunakan Galeri.");
      return;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    onCapture(new File([blob], `kamera-${timestamp}.jpg`, { type: "image/jpeg" }));
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ambil Gambar</DialogTitle>
          <DialogDescription>
            Izinkan akses kamera, lalu arahkan kamera ke dokumen pendukung.
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-black">
          <video
            ref={attachVideo}
            autoPlay
            playsInline
            muted
            onLoadedMetadata={() => setReady(true)}
            className={cn("size-full object-cover", (!ready || error) && "opacity-0")}
          />
          {!ready && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
              <Spinner className="size-6" />
              <p className="text-sm">Meminta akses kamera…</p>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm leading-relaxed text-white/90">
              {error}
            </div>
          )}
          {ready && !error && hasMultipleCameras && (
            <button
              type="button"
              onClick={toggleFacingMode}
              aria-label="Ganti kamera depan atau belakang"
              className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors outline-none hover:bg-black/70 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <HugeiconsIcon icon={SwitchCameraIcon} size={18} strokeWidth={1.8} />
            </button>
          )}
        </div>

        <DialogFooter>
          {error ? (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button
                onClick={() => {
                  onOpenChange(false);
                  onFallbackToGallery();
                }}
              >
                <HugeiconsIcon icon={Image01Icon} strokeWidth={1.8} data-icon="inline-start" />
                Gunakan Galeri
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" disabled={!ready} onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button disabled={!ready} onClick={() => void handleCapture()}>
                <HugeiconsIcon icon={Camera01Icon} strokeWidth={1.8} data-icon="inline-start" />
                Ambil Gambar
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
