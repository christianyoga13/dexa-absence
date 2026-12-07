import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Upload, XCircle } from 'lucide-react';
import {
  ALLOWED_IMAGE_TYPES,
  compressImageIfNeeded,
  MAX_UPLOAD_BYTES,
} from '../../utils/image';
import { Button } from './Button';

interface PhotoCaptureUploadProps {
  file: File | null;
  onChange: (file: File | null) => void;
}

export function PhotoCaptureUpload({ file, onChange }: PhotoCaptureUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError(
        'Kamera tidak dapat diakses. Izinkan akses kamera atau unggah file gambar secara manual.',
      );
    }
  };

  const captureSnapshot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `wfh-capture-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        onChange(capturedFile);
        stopCamera();
      },
      'image/jpeg',
      0.9,
    );
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = '';
    if (!selected) return;

    setFileError(null);
    stopCamera();

    if (!ALLOWED_IMAGE_TYPES.has(selected.type)) {
      setFileError('Format file harus JPG, PNG, atau WEBP.');
      return;
    }

    try {
      const processed = await compressImageIfNeeded(selected);
      if (processed.size > MAX_UPLOAD_BYTES) {
        setFileError('Ukuran foto setelah kompresi masih melebihi 5 MB.');
        return;
      }
      onChange(processed);
    } catch (err) {
      setFileError(
        err instanceof Error ? err.message : 'Gagal memproses file gambar.',
      );
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={<Upload className="h-4 w-4" />}
          onClick={() => fileInputRef.current?.click()}
        >
          Unggah Foto
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          icon={<Camera className="h-4 w-4" />}
          onClick={cameraActive ? stopCamera : startCamera}
        >
          {cameraActive ? 'Tutup Kamera' : 'Gunakan Kamera'}
        </Button>
        {file && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={<XCircle className="h-4 w-4 text-danger" />}
            onClick={() => onChange(null)}
          >
            Hapus
          </Button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileInput}
      />

      {(cameraError || fileError) && (
        <p className="rounded border border-danger/30 bg-danger-container px-3 py-2 text-xs text-danger-on-container">
          {fileError || cameraError}
        </p>
      )}

      {cameraActive && (
        <div className="overflow-hidden rounded border border-line bg-ink">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="aspect-video w-full object-cover"
          />
          <div className="flex justify-center border-t border-line bg-ink-inverse p-3">
            <Button
              type="button"
              variant="primary"
              icon={<Camera className="h-4 w-4" />}
              onClick={captureSnapshot}
            >
              Ambil Bukti Foto
            </Button>
          </div>
        </div>
      )}

      {!cameraActive && previewUrl && (
        <div className="relative overflow-hidden rounded border border-line bg-paper-low">
          <img
            src={previewUrl}
            alt="Pratinjau bukti foto WFH"
            className="max-h-64 w-full object-contain"
          />
          <div className="flex items-center justify-between border-t border-line bg-paper-card px-3 py-2 text-xs text-ink-muted">
            <span className="truncate font-mono">{file?.name}</span>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 font-semibold text-crimson hover:text-crimson-container"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Ganti Foto
            </button>
          </div>
        </div>
      )}

      {!cameraActive && !previewUrl && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded border border-dashed border-line-strong bg-paper-low px-4 py-8 text-center transition-colors duration-100 ease-out hover:border-crimson hover:bg-paper-base"
        >
          <Camera className="h-7 w-7 text-ink-muted" />
          <p className="mt-2 text-sm font-semibold text-ink">
            Unggah atau ambil bukti foto WFH
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Format JPG, PNG, atau WEBP maksimal 5 MB
          </p>
        </div>
      )}
    </div>
  );
}
