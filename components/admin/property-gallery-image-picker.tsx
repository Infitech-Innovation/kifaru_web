"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PropertyGalleryImagePickerProps {
  id: string;
  image: File | string | null;
  onChange: (image: File | null) => void;
  compact?: boolean;
}

export function PropertyGalleryImagePicker({
  id,
  image,
  onChange,
  compact = false,
}: PropertyGalleryImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [filePreview, setFilePreview] = useState<{ file: File; url: string } | null>(null);

  useEffect(() => {
    if (!(image instanceof File)) return;

    const url = URL.createObjectURL(image);
    const frameId = window.requestAnimationFrame(() => {
      setFilePreview({ file: image, url });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      URL.revokeObjectURL(url);
    };
  }, [image]);

  const previewUrl =
    typeof image === "string"
      ? image
      : image instanceof File && filePreview?.file === image
        ? filePreview.url
        : null;

  return (
    <div className="space-y-2">
      {previewUrl ? (
        <div
          className={
            compact
              ? "flex min-w-0 items-center gap-2"
              : "flex items-center gap-3 rounded-md border border-[#e3dbce] bg-white p-2"
          }
        >
          <div
            className={
              compact
                ? "relative h-12 w-16 shrink-0 overflow-hidden rounded-md bg-[#eeeee9]"
                : "relative h-16 w-20 shrink-0 overflow-hidden rounded-md bg-[#eeeee9]"
            }
          >
            <Image
              src={previewUrl}
              alt={image instanceof File ? `Preview of ${image.name}` : "Gallery image preview"}
              fill
              sizes={compact ? "64px" : "80px"}
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[#6b6b6b]">
              {image instanceof File ? image.name : "Selected image"}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={compact ? "h-8 px-2 text-xs" : "mt-1 h-8"}
              onClick={() => inputRef.current?.click()}
            >
              Change image
            </Button>
          </div>
        </div>
      ) : null}
      <Input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        aria-label={previewUrl ? "Change gallery image" : "Choose gallery image"}
        className={
          previewUrl
            ? "sr-only"
            : "h-auto min-h-11 cursor-pointer rounded-md border-dashed border-[#e3dbce] bg-white px-3 py-2 text-xs file:mr-3 file:rounded-md file:bg-[#eeeee9] file:px-3 file:py-1.5 file:text-xs file:font-semibold"
        }
        onChange={(event) => {
          const file = event.currentTarget.files?.[0] ?? null;
          event.currentTarget.value = "";
          onChange(file);
        }}
      />
    </div>
  );
}
