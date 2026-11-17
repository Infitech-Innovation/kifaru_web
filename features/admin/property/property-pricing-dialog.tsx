"use client";

import { useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ACCOMMODATION_TYPES, GUEST_TYPES, STAY_TYPES } from "@/types/category.types";
import { useCreatePropertyPricing } from "@/hooks/usePropertyPricing";
import { propertyPricingSchema } from "./pricing-schema";
import "./property-pricing-dialog.css";

const fieldClass = "mt-1.5 h-9 w-full rounded-lg border border-black/15 bg-white px-3 text-[13px] text-[var(--kifaru-primary)] outline-none focus:border-[var(--kifaru-accent)] focus:ring-1 focus:ring-[var(--kifaru-accent)] disabled:opacity-60";

function apiError(error: unknown): string {
  const fallback = "We couldn't add this price. Please try again.";
  if (!isAxiosError(error) || !error.response?.data || typeof error.response.data !== "object") return fallback;
  const messages = Object.entries(error.response.data).flatMap(([key, value]) => {
    const text = typeof value === "string" ? value : Array.isArray(value) ? value.filter((item) => typeof item === "string").join(" ") : "";
    return text ? [`${["detail", "error", "message", "non_field_errors"].includes(key) ? "" : `${key.replaceAll("_", " ")}: `}${text}`] : [];
  });
  return messages.join(" ") || fallback;
}

export default function PropertyPricingDialog({ propertySlug, propertyName, onClose }: { propertySlug: string; propertyName: string; onClose: () => void }) {
  const create = useCreatePropertyPricing();
  const saving = useRef(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || create.isPending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = propertyPricingSchema.safeParse({
      ...Object.fromEntries(data),
      includes_breakfast: data.has("includes_breakfast"),
      includes_fullboard: data.has("includes_fullboard"),
    });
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
      // Preserve the entered values and show the server error for retry.
    } finally {
      saving.current = false;
    }
  }

  const feedback = (name: string) => errors[name] && <span id={`pricing-${name}-error`} className="mt-1 block text-xs text-red-700">{errors[name]}</span>;
  const accessibility = (name: string) => ({ "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `pricing-${name}-error` : undefined });

  return (
    <Dialog open disablePointerDismissal onOpenChange={(open, details) => {
      if (open) return;
      if (details.reason !== "close-press" || saving.current || create.isPending) { details.cancel(); return; }
      onClose();
    }}>
      <DialogContent showCloseButton={!create.isPending} className="property-pricing-dialog max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto bg-[var(--kifaru-surface)] p-5 text-[13px] leading-5 text-[var(--kifaru-primary)] sm:max-w-[640px] sm:p-6">
        <DialogHeader className="gap-1 pr-6">
          <DialogTitle>Add pricing option</DialogTitle>
          <DialogDescription className="text-xs text-[var(--kifaru-body)]">Set accommodation and stay rates for {propertyName}.</DialogDescription>
        </DialogHeader>

        <form onSubmit={save} className="space-y-4" aria-busy={create.isPending} onChange={() => { if (added) setAdded(false); if (create.isError) create.reset(); }}>
          {added && <div role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800"><CheckCircle2 size={16} className="shrink-0" aria-hidden="true" /><p>Pricing option added. You can add another rate or close this window.</p></div>}
          <fieldset disabled={create.isPending} className="grid gap-3 sm:grid-cols-3">
            <legend className="sr-only">Pricing details</legend>
            {[
              { name: "accommodation_type", label: "Accommodation", options: ACCOMMODATION_TYPES },
              { name: "guest_type", label: "Guest type", options: GUEST_TYPES },
              { name: "stay_type", label: "Stay type", options: STAY_TYPES },
            ].map(({ name, label, options }) => <label key={name} className="min-w-0 text-xs font-medium">{label}
              <select name={name} className={fieldClass} {...accessibility(name)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>{feedback(name)}
            </label>)}
            {[
              { name: "number_of_guests", label: "Number of guests", min: 1, value: 1 },
              { name: "min_nights", label: "Minimum nights", min: 1, value: 1 },
              { name: "max_nights", label: "Maximum nights", min: 0, value: 0 },
            ].map(({ name, label, min, value }) => <label key={name} className="min-w-0 text-xs font-medium">{label}
              <input name={name} type="number" min={min} max={4294967295} step="1" required defaultValue={value} className={fieldClass} {...accessibility(name)} />
              {name === "max_nights" && <span className="mt-1 block text-[11px] font-normal text-[var(--kifaru-body)]">0 means no limit.</span>}{feedback(name)}
            </label>)}
            <div className="grid gap-3 sm:col-span-3 sm:grid-cols-2">
              {[
                { name: "price_per_night", label: "Price per night (EUR)" },
                { name: "weekly_price", label: "Weekly price (EUR)" },
              ].map(({ name, label }) => <label key={name} className="min-w-0 text-xs font-medium">{label}
                <input name={name} type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" required className={fieldClass} {...accessibility(name)} />{feedback(name)}
              </label>)}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-lg border border-black/10 bg-white/60 p-3 text-xs sm:col-span-3">
              <label className="flex items-center gap-2"><input type="checkbox" name="includes_breakfast" className="size-4 accent-[var(--kifaru-primary)]" />Includes breakfast</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="includes_fullboard" className="size-4 accent-[var(--kifaru-primary)]" />Includes full board</label>
            </div>
          </fieldset>
          {create.isError && <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-800"><AlertCircle size={16} className="shrink-0" aria-hidden="true" /><p>{apiError(create.error)}</p></div>}
          <div className="flex justify-end gap-2 border-t border-black/10 pt-3">
            <Button type="button" variant="outline" disabled={create.isPending} onClick={onClose} className="text-[13px]">Close</Button>
            <Button type="submit" disabled={create.isPending} className="bg-[var(--kifaru-primary)] text-[13px] text-white hover:opacity-90">{create.isPending ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" />Saving...</> : "Add pricing"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
