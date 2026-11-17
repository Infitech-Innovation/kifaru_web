"use client";

import { useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FEATURE_TYPES } from "@/types/category.types";
import { useCreatePropertyFeature } from "@/hooks/usePropertyFeatures";
import { propertyFeatureSchema } from "./feature-schema";
import "./property-feature-dialog.css";

const fieldClass = "mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-[13px] text-[var(--kifaru-primary)] outline-none focus:border-[var(--kifaru-accent)] focus:ring-1 focus:ring-[var(--kifaru-accent)] disabled:opacity-60";

function apiError(error: unknown): string {
  const fallback = "We couldn't add this feature. Please try again.";
  if (!isAxiosError(error) || !error.response?.data || typeof error.response.data !== "object") return fallback;
  return Object.entries(error.response.data).flatMap(([key, value]) => {
    const text = typeof value === "string" ? value : Array.isArray(value) ? value.filter((item) => typeof item === "string").join(" ") : "";
    return text ? [`${["detail", "error", "message", "non_field_errors"].includes(key) ? "" : `${key.replaceAll("_", " ")}: `}${text}`] : [];
  }).join(" ") || fallback;
}

export default function PropertyFeatureDialog({ propertySlug, propertyName, onClose }: { propertySlug: string; propertyName: string; onClose: () => void }) {
  const create = useCreatePropertyFeature();
  const saving = useRef(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || create.isPending) return;
    const form = event.currentTarget;
    const result = propertyFeatureSchema.safeParse(Object.fromEntries(new FormData(form)));
    setAdded(false);
    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) nextErrors[String(issue.path[0])] ??= issue.message;
      setErrors(nextErrors);
      form.querySelector<HTMLElement>(`[name="${String(result.error.issues[0].path[0])}"]`)?.focus();
      return;
    }
    setErrors({});
    saving.current = true;
    try {
      await create.mutateAsync({ slug: propertySlug, payload: result.data });
      form.reset();
      setAdded(true);
    } catch {
      // Keep the entered details available for retry.
    } finally {
      saving.current = false;
    }
  }

  const accessibility = (name: string) => ({ "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `feature-${name}-error` : undefined });
  const feedback = (name: string) => errors[name] && <span id={`feature-${name}-error`} className="mt-1 block text-xs text-red-700">{errors[name]}</span>;

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open, details) => {
      if (open) return;
      if (details.reason !== "close-press" || saving.current || create.isPending) { details.cancel(); return; }
      onClose();
    }}>
      <DialogContent showCloseButton={!create.isPending} className="property-feature-dialog max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto bg-[var(--kifaru-surface)] p-5 text-[13px] leading-5 text-[var(--kifaru-primary)] sm:max-w-[560px] sm:p-6">
        <DialogHeader className="gap-1 pr-6">
          <DialogTitle>Add property feature</DialogTitle>
          <DialogDescription className="text-xs text-[var(--kifaru-body)]">Highlight a facility, service, or experience at {propertyName}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="space-y-4" aria-busy={create.isPending} onChange={() => { if (added) setAdded(false); if (create.isError) create.reset(); }}>
          {added && <div role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 size={16} className="shrink-0" aria-hidden="true" /><p>Feature added. You can add another feature or close this window.</p></div>}
          <fieldset disabled={create.isPending} className="grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Feature details</legend>
            <label className="text-xs font-medium">Feature type
              <select name="feature_type" className={fieldClass} {...accessibility("feature_type")}>{FEATURE_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select>{feedback("feature_type")}
            </label>
            <label className="text-xs font-medium">Name
              <input name="name" required placeholder="e.g. Infinity pool" className={fieldClass} {...accessibility("name")} />{feedback("name")}
            </label>
            <label className="text-xs font-medium sm:col-span-2">Description <span className="font-normal text-[var(--kifaru-body)]">(Optional)</span>
              <textarea name="description" rows={3} placeholder="Describe what guests can enjoy." className={`${fieldClass} resize-y`} {...accessibility("description")} />{feedback("description")}
            </label>
            <label className="text-xs font-medium sm:col-span-2">Icon <span className="font-normal text-[var(--kifaru-body)]">(Optional)</span>
              <input name="icon" placeholder="Icon name or URL" className={fieldClass} {...accessibility("icon")} />{feedback("icon")}
            </label>
          </fieldset>
          {create.isError && <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-800"><AlertCircle size={16} className="shrink-0" aria-hidden="true" /><p>{apiError(create.error)}</p></div>}
          <div className="flex justify-end gap-2 border-t border-black/10 pt-3">
            <Button type="button" variant="outline" disabled={create.isPending} onClick={onClose} className="text-[13px]">Close</Button>
            <Button type="submit" disabled={create.isPending} className="bg-[var(--kifaru-primary)] text-[13px] text-white hover:opacity-90">{create.isPending ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" />Saving...</> : "Add feature"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
