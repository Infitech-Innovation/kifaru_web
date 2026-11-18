"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import { ChevronDown, ChevronLeft, ImagePlus, Star, X } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { getMediaUrl } from "@/lib/media";
import { cn } from "@/lib/utils";
import { createGallerySchema, type GalleryFormValues } from "@/schemas/gallery";
import { CATEGORY_LABELS } from "@/types/category.types";
import type { GalleryFormData, GalleryPhoto } from "@/types/gallery.types";
import Link from "next/link";

interface GalleryModalProps {
    open?: boolean;
    onClose?: () => void;
    onSubmit?: (data: GalleryFormData) => void;
    editImage?: GalleryPhoto | null;
    isSubmitting?: boolean;
    /** Total images already in the gallery — used to auto-number a new image (nextOrder = count + 1). */
    existingCount?: number;
}

const getInitialFormData = (
    editImage?: GalleryPhoto | null,
    existingCount = 0,
): GalleryFormData => ({
    image: null,
    title: editImage?.title ?? "",
    category: editImage?.category ?? "property_showcase",
    order: editImage?.order ?? existingCount + 1,
    is_featured: editImage?.is_featured ?? false,
    is_active: editImage?.is_active ?? true,
});

/** A small labeled on/off switch — used for Featured and Active. */
function Toggle({
    checked,
    onChange,
    label,
    description,
}: {
    checked: boolean;
    onChange: (value: boolean) => void;
    label: string;
    description: string;
}) {
    return (
        <div className="flex items-center justify-between gap-4 py-3">
            <div>
                <p className="text-sm font-medium text-[#1c1c1c]">{label}</p>
                <p className="text-[0.8rem] leading-5 text-[#1c1c1c]/55">{description}</p>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(!checked)}
                className={cn(
                    "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ease-out",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b89b5e]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf4]",
                    checked ? "bg-[#3f4a3c]" : "bg-[#3f4a3c]/15",
                )}
            >
                <span
                    className={cn(
                        "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out",
                        checked && "translate-x-5",
                    )}
                />
            </button>
        </div>
    );
}

const inputClass =
    "flex h-11 w-full rounded-xl border-0 bg-[#3f4a3c]/[0.045] px-3.5 text-sm text-[#1c1c1c] outline-none transition-colors placeholder:text-[#1c1c1c]/35 focus-visible:bg-[#3f4a3c]/[0.08] focus-visible:ring-2 focus-visible:ring-[#b89b5e]/40";

export function GalleryForm({
    open,
    onClose,
    onSubmit: onSubmitProp,
    editImage,
    isSubmitting = false,
    existingCount = 0,
}: GalleryModalProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const initialFormData = useMemo(
        () => getInitialFormData(editImage, existingCount),
        [editImage, existingCount],
    );
    const hasExistingImage = Boolean(editImage?.image);
    const gallerySchema = useMemo(
        () => createGallerySchema(hasExistingImage),
        [hasExistingImage],
    );

    const {
        register,
        handleSubmit,
        setValue,
        control,
        reset,
        clearErrors,
        formState: { errors },
    } = useForm<GalleryFormValues>({
        resolver: zodResolver(gallerySchema),
        defaultValues: initialFormData,
        mode: "onBlur",
        reValidateMode: "onChange",
    });

    const [previewOverride, setPreviewOverride] = useState<{ initial: GalleryFormData; url: string | null } | null>(null);
    const preview = previewOverride?.initial === initialFormData
        ? previewOverride.url
        : editImage?.image ? getMediaUrl(editImage.image) : null;
    const [isDragging, setIsDragging] = useState(false);

    const isDialogMode = open !== undefined || onClose !== undefined || onSubmitProp !== undefined;
    const isFeatured = useWatch({ control, name: "is_featured" });
    const isActive = useWatch({ control, name: "is_active" });
    const currentOrder = useWatch({ control, name: "order" });

    useEffect(() => {
        reset(initialFormData);
    }, [initialFormData, reset]);

    const handleFileChange = (file: File | null) => {
        if (!file) return;

        setValue("image", file, { shouldDirty: true, shouldValidate: true });
        clearErrors("image");

        const reader = new FileReader();
        reader.onloadend = () => setPreviewOverride({ initial: initialFormData, url: reader.result as string });
        reader.readAsDataURL(file);
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);

        const file = event.dataTransfer.files[0];
        if (file?.type.startsWith("image/")) {
            handleFileChange(file);
        }
    };

    const onSubmitForm: SubmitHandler<GalleryFormValues> = (data) => {
        onSubmitProp?.(data);
    };

    const content = (

        <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-[28px] border border-[#3f4a3c]/10 bg-[#faf8f5] shadow-[0_18px_60px_rgba(24,36,58,0.08)] md:grid-cols-2">
            
            {/* Photo — flush, edge to edge */}
            <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                role="button"
                tabIndex={0}
                className={cn(
                    "group relative min-h-[280px] cursor-pointer overflow-hidden transition-colors duration-150 md:min-h-full",
                    isDragging ? "bg-[#3f4a3c]/[0.08]" : "bg-[#3f4a3c]/[0.04] hover:bg-[#3f4a3c]/[0.06]",
                )}
            >
                {preview ? (
                    <div className="relative h-full w-full">
                        <Image src={preview} alt="Preview" fill className="object-cover" unoptimized />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100" />

                        {isFeatured && (
                            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#3f4a3c] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.15em] text-white shadow-sm">
                                <Star className="h-3 w-3 fill-current" />
                                Featured
                            </span>
                        )}

                        <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-[0.68rem] font-medium text-white">
                            #{currentOrder}
                        </span>

                        {editImage && (
                            <span className="absolute bottom-3 right-3 rounded-full border border-white/50 bg-white/70 px-3 py-1.5 text-[0.72rem] font-medium text-[#1c1c1c]/75 shadow-sm backdrop-blur-sm transition group-hover:bg-white/90">
                                Change image
                            </span>
                        )}

                        <Button
                            type="button"
                            size="icon"
                            variant="secondary"
                            className="absolute right-3 top-3 rounded-full bg-white/95 text-[#1c1c1c] hover:bg-white"
                            onClick={(event) => {
                                event.stopPropagation();
                                setPreviewOverride({ initial: initialFormData, url: null });
                                setValue("image", null, { shouldDirty: true, shouldValidate: true });
                                clearErrors("image");
                            }}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                ) : (
                    <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 px-8 text-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3f4a3c]/[0.06] text-[#1c1c1c]/70">
                            <ImagePlus className="h-5 w-5" />
                        </span>
                        <div>
                            <p className="text-sm font-medium text-[#1c1c1c]">
                                Drop an image here, or click to browse
                            </p>
                            <p className="mt-1 text-[0.8rem] text-[#1c1c1c]/45">
                                JPG or PNG, landscape orientation works best
                            </p>
                        </div>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
                />
            </div>

            {/* Details */}
            <form onSubmit={handleSubmit(onSubmitForm)} className="flex flex-col px-7 py-8 sm:px-8">
                <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.35em] text-[#3f4a3c]">
                        Gallery · #{currentOrder}
                    </p>
                    <h2 className="mt-2 font-serif text-[clamp(1.5rem,2vw,2rem)] text-[#1c1c1c]">
                        {editImage ? "Edit gallery image" : "Add a new gallery image"}
                    </h2>
                </div>

                {(errors.title?.message || errors.category?.message || errors.image?.message) && (
                    <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-500/[0.07] px-4 py-3 text-sm text-red-600">
                        {errors.image?.message ?? errors.title?.message ?? errors.category?.message}
                    </div>
                )}

                <div className="mt-6 space-y-5">
                    <div className="space-y-2">
                        <label htmlFor="gallery-title" className="text-sm font-medium text-[#1c1c1c]">
                            Title
                        </label>
                        <input
                            id="gallery-title"
                            {...register("title")}
                            placeholder="e.g. Lakeside Suite"
                            className={inputClass}
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="gallery-category" className="text-sm font-medium text-[#1c1c1c]">
                            Category
                        </label>
                        <div className="relative">
                            <select
                                id="gallery-category"
                                {...register("category")}
                                className={cn(inputClass, "appearance-none pr-10")}
                            >
                                {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1c1c1c]/40" />
                        </div>
                    </div>

                    <div className="divide-y divide-[#172338]/10 rounded-xl bg-[#3f4a3c]/[0.03] px-4">
                        <Toggle
                            label="Featured"
                            description="Highlight this image in the gallery."
                            checked={isFeatured}
                            onChange={(value) => setValue("is_featured", value, { shouldDirty: true })}
                        />
                        <Toggle
                            label="Active"
                            description="Visible to visitors browsing the gallery."
                            checked={isActive}
                            onChange={(value) => setValue("is_active", value, { shouldDirty: true })}
                        />
                    </div>
                </div>

                <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        size="lg"
                        className="h-12 flex-1 bg-[#b89b5e] text-base text-[#1c1c1c] hover:bg-[#a88b52]"
                    >
                        {isSubmitting ? "Saving..." : editImage ? "Save changes" : "Add image"}
                    </Button>
                    {isDialogMode && (
                        <Button
                            variant="outline"
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="h-12 border-[#3f4a3c]/20 bg-transparent text-[#1c1c1c] hover:bg-[#3f4a3c]/5"
                        >
                            Cancel
                        </Button>
                    )}
                </div>
            </form>
        </div>
    );

    return (
        <div>
            {/* Back link */}
            <div className="shrink-0">
                    <Button
                        variant="ghost"
                        className={cn(
                            "h-auto gap-2 p-0",
                            "font-serif text-[1.05rem] font-normal text-[#1c1c1c]/70",
                            "hover:bg-transparent hover:text-[#1c1c1c]",
                        )}
                    >
                        <Link href="/admin/gallery" className="flex items-center gap-2 pb-6">
                            <ChevronLeft className="size-5 stroke-[1.5]" />
                            Back to Gallery
                        </Link>
                    </Button>
                </div>
            {content}
        </div>
    );
}
