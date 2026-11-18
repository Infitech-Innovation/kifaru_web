"use client";

import { LoadingSkeleton, SkeletonLine } from "@/components/ui/loading-skeleton";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BadgePercent,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Copy,
  Gift,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  TicketPercent,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useCreatePromoCode,
  useDeletePromoCode,
  useGeneratePromoCode,
  usePromo,
  usePromoList,
  usePromoUsage,
  useUpdatePromoCode,
} from "@/hooks/usePromo";
import type {
  CreatePromoCodePayload,
  PromoCode,
  PromoDiscountType,
  UpdatePromoCodePayload,
} from "@/types/promo.types";
import type { PromoId } from "@/services/promo.endpoints";

type PromoStatusFilter = "all" | "active" | "inactive" | "expired" | "exhausted";
type PromoFormState = {
  code: string;
  discount_type: PromoDiscountType;
  discount_value: string;
  max_uses: string;
  valid_from: string;
  valid_until: string;
  description: string;
  is_active: boolean;
};

const EMPTY_FORM: PromoFormState = {
  code: "",
  discount_type: "percentage",
  discount_value: "10",
  max_uses: "",
  valid_from: "",
  valid_until: "",
  description: "",
  is_active: true,
};
const EMPTY_PROMOS: PromoCode[] = [];

type PromoPageMode = "create" | "edit";

const STATUS_FILTERS: { value: PromoStatusFilter; label: string }[] = [
  { value: "all", label: "All codes" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "expired", label: "Expired" },
  { value: "exhausted", label: "Used up" },
];

function getPromoState(promo: PromoCode): PromoStatusFilter {
  if (promo.is_expired) return "expired";
  if (promo.is_exhausted) return "exhausted";
  return promo.is_active && promo.is_valid ? "active" : "inactive";
}

function getPromoStateLabel(promo: PromoCode) {
  const state = getPromoState(promo);
  return STATUS_FILTERS.find((filter) => filter.value === state)?.label ?? "Inactive";
}

function promoStateClass(promo: PromoCode) {
  switch (getPromoState(promo)) {
    case "active":
      return "bg-[#eeeee9] text-[#3f4a3c]";
    case "expired":
      return "bg-[#eeeee9] text-[#6b6b6b]";
    case "exhausted":
      return "bg-[#f1ece3] text-[#3f4a3c]";
    default:
      return "bg-[#f1ece3] text-[#9b5042]";
  }
}

function formatPromoValue(promo: Pick<PromoCode, "discount_type" | "discount_value">) {
  return promo.discount_type === "full"
    ? "100% off"
    : `${promo.discount_value}% off`;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "No expiry";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getErrorMessage(error: unknown, fallback: string) {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function buildPayload(form: PromoFormState): CreatePromoCodePayload {
  const payload: CreatePromoCodePayload = {
    code: form.code.trim().toUpperCase(),
    discount_type: form.discount_type,
    description: form.description.trim(),
  };

  if (form.discount_type === "percentage") {
    payload.discount_value = Number(form.discount_value);
  }

  if (form.max_uses) payload.max_uses = Number(form.max_uses);
  if (form.valid_from) payload.valid_from = form.valid_from;
  if (form.valid_until) payload.valid_until = form.valid_until;

  return payload;
}

function getFormState(promo: PromoCode): PromoFormState {
  return {
    code: promo.code,
    discount_type: promo.discount_type,
    discount_value: String(promo.discount_value),
    max_uses: String(promo.max_uses),
    valid_from: promo.valid_from?.slice(0, 10) ?? "",
    valid_until: promo.valid_until?.slice(0, 10) ?? "",
    description: promo.description,
    is_active: promo.is_active,
  };
}

function PromoSummaryCard({
  label,
  value,
  supporting,
  icon: Icon,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  supporting: string;
  icon: typeof TicketPercent;
  tone: "green" | "amber" | "neutral";
}) {
  const tones = {
    green: "bg-[#eeeee9] text-[#6b6b6b]",
    amber: "bg-[#f1ece3] text-[#3f4a3c]",
    neutral: "bg-[#eeeee9] text-[#6b6b6b]",
  };

  return (
    <article className="flex items-center gap-3.5 rounded-lg border border-[#e3dbce] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
      <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tones[tone]}`}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#6b6b6b]">{label}</p>
        <p className="mt-0.5 text-xl font-semibold tracking-[-0.03em] text-[#1c1c1c]">{value}</p>
        <p className="mt-0.5 truncate text-[11px] text-[#6b6b6b]">{supporting}</p>
      </div>
    </article>
  );
}

export default function PromoCodesPage({
  formMode,
  promoId,
}: {
  formMode?: PromoPageMode;
  promoId?: PromoId;
} = {}) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedPromoId, setSelectedPromoId] = useState<PromoId | null>(null);
  const [usagePage, setUsagePage] = useState(1);
  const [promoToDelete, setPromoToDelete] = useState<PromoCode | null>(null);
  const [form, setForm] = useState<PromoFormState>(EMPTY_FORM);
  const [initializedPromoId, setInitializedPromoId] = useState<PromoId | null>(null);
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  const promoList = usePromoList(page, !formMode);
  const createPromo = useCreatePromoCode();
  const updatePromo = useUpdatePromoCode();
  const deletePromo = useDeletePromoCode();
  const generatePromo = useGeneratePromoCode();
  const promoDetail = usePromo(selectedPromoId);
  const editPromoQuery = usePromo(formMode === "edit" ? promoId : null);
  const promoUsage = usePromoUsage(selectedPromoId, usagePage);
  const editingPromo = formMode === "edit" ? editPromoQuery.data ?? null : null;

  if (editingPromo && initializedPromoId !== editingPromo.id) {
    setForm(getFormState(editingPromo));
    setInitializedPromoId(editingPromo.id);
  }

  const promos = promoList.data?.results ?? EMPTY_PROMOS;
  const filteredPromos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return promos.filter((promo) => {
      if (!query) return true;

      return [promo.code, promo.description, promo.created_by_email]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase().includes(query));
    });
  }, [promos, search]);

  const activeOnPage = promos.filter((promo) => getPromoState(promo) === "active").length;
  const redemptionsOnPage = promos.reduce((total, promo) => total + promo.times_used, 0);
  const unavailableSummary = !promoList.data && !promoList.isLoading;

  function openCreateForm() {
    router.push("/admin/promo/create");
  }

  function openEditForm(promo: PromoCode) {
    setFormError("");
    setActionError("");
    setSelectedPromoId(null);
    router.push(`/admin/promo/${promo.id}/edit`);
  }

  async function handleGenerateCode() {
    setFormError("");
    try {
      const generated = await generatePromo.mutateAsync({ prefix: "KIF" });
      setForm((current) => ({ ...current, code: generated.code }));
    } catch (error) {
      setFormError(getErrorMessage(error, "Could not generate a promo code. Try again."));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const value = Number(form.discount_value);
    const maxUses = form.max_uses ? Number(form.max_uses) : undefined;
    if (formMode === "edit" && !editingPromo) {
      setFormError("Promo code details are not available. Please reload and try again.");
      return;
    }
    if (!form.code.trim()) {
      setFormError("Enter a promo code or generate one.");
      return;
    }
    if (form.discount_type === "percentage" && (!Number.isFinite(value) || value <= 0 || value > 100)) {
      setFormError("Percentage discount must be between 1 and 100.");
      return;
    }
    if (form.max_uses && (!Number.isInteger(maxUses) || (maxUses ?? 0) < 1)) {
      setFormError("Maximum uses must be a positive whole number.");
      return;
    }
    if (form.valid_from && form.valid_until && form.valid_until < form.valid_from) {
      setFormError("The expiry date must be on or after the start date.");
      return;
    }

    try {
      if (editingPromo) {
        const payload: UpdatePromoCodePayload = {
          ...buildPayload(form),
          is_active: form.is_active,
        };
        await updatePromo.mutateAsync({ id: editingPromo.id, payload });
        toast.success("Promo code updated", { description: `${payload.code} has been updated.` });
      } else {
        const payload = buildPayload(form);
        await createPromo.mutateAsync(payload);
        toast.success("Promo code created", { description: `${payload.code} is ready to use.` });
      }
      router.push("/admin/promo");
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          editingPromo
            ? "Could not update this promo code. Please try again."
            : "Could not create this promo code. Please try again.",
        ),
      );
    }
  }

  async function togglePromo(promo: PromoCode) {
    setActionError("");
    try {
      await updatePromo.mutateAsync({
        id: promo.id,
        payload: { is_active: !promo.is_active },
      });
      toast.success(promo.is_active ? "Promo code deactivated" : "Promo code activated", {
        description: promo.code,
      });
    } catch (error) {
      setActionError(getErrorMessage(error, `Could not update ${promo.code}. Please try again.`));
    }
  }

  async function handleDelete() {
    if (!promoToDelete) return;
    setActionError("");
    try {
      await deletePromo.mutateAsync(promoToDelete.id);
      if (selectedPromoId === promoToDelete.id) setSelectedPromoId(null);
      toast.success("Promo code deleted", { description: promoToDelete.code });
      setPromoToDelete(null);
    } catch (error) {
      setActionError(getErrorMessage(error, `Could not delete ${promoToDelete.code}. Please try again.`));
    }
  }

  async function copyPromoCode(code: string) {
    setActionError("");
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success("Promo code copied", { description: code });
      window.setTimeout(() => setCopiedCode(""), 1800);
    } catch (error) {
      setActionError(getErrorMessage(error, "Could not copy the code. Please select and copy it manually."));
    }
  }

  const isSaving = createPromo.isPending || updatePromo.isPending;
  const detailPromo = promoDetail.data;
  const usageData = promoUsage.data;

  if (formMode) {
    if (
      formMode === "edit" &&
      (editPromoQuery.isLoading || initializedPromoId !== editingPromo?.id)
    ) {
      return (
        <LoadingSkeleton label="Loading promo code" variant="form" className="max-w-3xl" />
      );
    }

    if (formMode === "edit" && (editPromoQuery.isError || !editingPromo)) {
      return (
        <section className="mx-auto max-w-3xl rounded-xl border border-[#f0d8d2] bg-[#faf8f5] p-6 text-[#8f493d]">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="text-base font-semibold">Promo code unavailable</h1>
              <p className="mt-1 text-sm">
                {editPromoQuery.error
                  ? getErrorMessage(editPromoQuery.error, "The promo code could not be loaded.")
                  : "The promo code could not be found."}
              </p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => void editPromoQuery.refetch()}
                  className="text-xs font-semibold underline underline-offset-2"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/admin/promo")}
                  className="text-xs font-semibold underline underline-offset-2"
                >
                  Back to promo codes
                </button>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="mx-auto w-full max-w-3xl space-y-6 pb-10 text-[#1c1c1c]">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1.5 text-xs font-medium text-[#6b6b6b]">
              <button
                type="button"
                onClick={() => router.push("/admin/promo")}
                className="hover:text-[#3f4a3c]"
              >
                Promo codes
              </button>
              <span className="mx-1.5 text-[#6b6b6b]">/</span>
              {editingPromo ? "Edit" : "Create"}
            </p>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.04em] sm:text-[32px]">
              {editingPromo ? "Edit promo code" : "Create promo code"}
            </h1>
            <p className="mt-1.5 text-sm leading-5 text-[#6b6b6b]">
              {editingPromo
                ? "Update discount settings and availability."
                : "Set a discount and choose when the code can be used."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/admin/promo")}
            className="h-10 shrink-0 rounded-lg border border-[#e3dbce] px-4 text-sm font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c]"
          >
            Cancel
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-xl border border-[#e3dbce] bg-white shadow-[0_1px_2px_rgba(34,48,37,0.03)]"
        >
          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <span className="mb-2 block text-xs font-semibold text-[#6b6b6b]">Discount type</span>
              <div className="grid grid-cols-2 gap-3">
                {(["percentage", "full"] as const).map((discountType) => {
                  const selected = form.discount_type === discountType;
                  return (
                    <button
                      key={discountType}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setForm((current) => ({ ...current, discount_type: discountType }))}
                      className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c] ${
                        selected ? "border-[#3f4a3c] bg-[#faf8f5]" : "border-[#e3dbce] hover:bg-[#faf8f5]"
                      }`}
                    >
                      <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${selected ? "bg-[#eeeee9] text-[#3f4a3c]" : "bg-[#eeeee9] text-[#6b6b6b]"}`}>
                        {discountType === "full" ? <Gift className="size-4" aria-hidden="true" /> : <BadgePercent className="size-4" aria-hidden="true" />}
                      </span>
                      <span>
                        <span className="block text-xs font-semibold text-[#6b6b6b]">
                          {discountType === "full" ? "Free booking" : "Percentage off"}
                        </span>
                        <span className="mt-1 block text-[11px] leading-4 text-[#6b6b6b]">
                          {discountType === "full" ? "Comp the entire booking." : "Discount a percentage of the total."}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="promo-code" className="mb-1.5 block text-xs font-semibold text-[#6b6b6b]">Promo code</label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    required
                    maxLength={40}
                    value={form.code}
                    onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase().replace(/\s/g, "") }))}
                    placeholder="e.g. SUMMER20"
                    className="h-10 min-w-0 flex-1 rounded-lg border border-[#e3dbce] bg-white px-3 text-sm font-mono font-semibold uppercase tracking-[0.04em] text-[#6b6b6b] outline-none placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
                  />
                  <button
                    type="button"
                    onClick={() => void handleGenerateCode()}
                    disabled={generatePromo.isPending}
                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[#e3dbce] px-3 text-xs font-semibold text-[#3f4a3c] transition hover:bg-[#faf8f5] disabled:opacity-50"
                  >
                    {generatePromo.isPending ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> : <Sparkles className="size-3.5" aria-hidden="true" />}
                    Generate
                  </button>
                </div>
              </div>
              {form.discount_type === "percentage" ? (
                <div>
                  <label htmlFor="promo-discount" className="mb-1.5 block text-xs font-semibold text-[#6b6b6b]">Discount percentage</label>
                  <div className="relative">
                    <input
                      id="promo-discount"
                      type="number"
                      required
                      min={1}
                      max={100}
                      step={1}
                      value={form.discount_value}
                      onChange={(event) => setForm((current) => ({ ...current, discount_value: event.target.value }))}
                      className="h-10 w-full rounded-lg border border-[#e3dbce] bg-white px-3 pr-9 text-sm text-[#6b6b6b] outline-none focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#6b6b6b]">%</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-end">
                  <div className="flex h-10 w-full items-center gap-2 rounded-lg bg-[#faf8f5] px-3 text-xs text-[#6b6b6b]">
                    <Gift className="size-4 text-[#6b6b6b]" aria-hidden="true" />
                    The full booking amount is discounted.
                  </div>
                </div>
              )}
              <div>
                <label htmlFor="promo-max-uses" className="mb-1.5 block text-xs font-semibold text-[#6b6b6b]">Maximum redemptions</label>
                <input
                  id="promo-max-uses"
                  type="number"
                  min={1}
                  step={1}
                  value={form.max_uses}
                  onChange={(event) => setForm((current) => ({ ...current, max_uses: event.target.value }))}
                  placeholder="Unlimited"
                  className="h-10 w-full rounded-lg border border-[#e3dbce] bg-white px-3 text-sm text-[#6b6b6b] outline-none placeholder:text-[#6b6b6b] focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
                />
                <p className="mt-1 text-[10px] text-[#6b6b6b]">Leave blank for no redemption limit.</p>
              </div>
              <div>
                <label htmlFor="promo-valid-from" className="mb-1.5 block text-xs font-semibold text-[#6b6b6b]">Valid from</label>
                <input
                  id="promo-valid-from"
                  type="date"
                  value={form.valid_from}
                  onChange={(event) => setForm((current) => ({ ...current, valid_from: event.target.value }))}
                  className="h-10 w-full rounded-lg border border-[#e3dbce] bg-white px-3 text-sm text-[#6b6b6b] outline-none focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
                />
              </div>
              <div>
                <label htmlFor="promo-valid-until" className="mb-1.5 block text-xs font-semibold text-[#6b6b6b]">Expiry date</label>
                <input
                  id="promo-valid-until"
                  type="date"
                  min={form.valid_from || undefined}
                  value={form.valid_until}
                  onChange={(event) => setForm((current) => ({ ...current, valid_until: event.target.value }))}
                  className="h-10 w-full rounded-lg border border-[#e3dbce] bg-white px-3 text-sm text-[#6b6b6b] outline-none focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
                />
              </div>
              {editingPromo && (
                <label className="flex items-center justify-between gap-3 rounded-lg border border-[#e3dbce] p-3">
                  <span>
                    <span className="block text-xs font-semibold text-[#6b6b6b]">Code is active</span>
                    <span className="mt-0.5 block text-[10px] text-[#6b6b6b]">Inactive codes cannot be redeemed.</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="size-4 accent-[#3f4a3c]"
                  />
                </label>
              )}
            </div>

            <div>
              <label htmlFor="promo-description" className="mb-1.5 block text-xs font-semibold text-[#6b6b6b]">
                Description <span className="font-normal text-[#6b6b6b]">(optional)</span>
              </label>
              <textarea
                id="promo-description"
                rows={3}
                maxLength={240}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Add a note about who this offer is for."
                className="w-full resize-y rounded-lg border border-[#e3dbce] bg-white px-3 py-2.5 text-sm leading-5 text-[#6b6b6b] outline-none placeholder:text-[#6b6b6b] focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
              />
            </div>

            {formError && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#f0d8d2] bg-[#faf8f5] px-3 py-2.5 text-xs text-[#8f493d]">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <p>{formError}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-[#e3dbce] bg-[#faf8f5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="hidden items-center gap-1.5 text-[10px] text-[#6b6b6b] sm:flex">
              <CircleHelp className="size-3.5" aria-hidden="true" />
              Promo code will be normalized to uppercase.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => router.push("/admin/promo")}
                disabled={isSaving}
                className="h-9 rounded-lg border border-[#e3dbce] px-3.5 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#eeeee9] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving || generatePromo.isPending}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#b89b5e] px-4 text-xs font-semibold text-[#1c1c1c] transition hover:bg-[#a88b52] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving && <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />}
                {editingPromo ? "Save changes" : "Create code"}
              </button>
            </div>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="admin-page mx-auto w-full max-w-[1440px] space-y-6 pb-10 text-[#1c1c1c] sm:space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-medium text-[#6b6b6b]">
            Admin <span className="mx-1.5 text-[#6b6b6b]">/</span> Offers
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.04em] sm:text-[32px]">
            Promo codes
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-[#6b6b6b]">
            Create discounts, manage availability, and track redemptions.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#b89b5e] px-4 text-sm font-semibold text-[#1c1c1c] shadow-sm transition hover:bg-[#a88b52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Create promo code
        </button>
      </header>

      {promoList.isError && (
        <div role="alert" className="flex flex-col gap-3 rounded-lg border border-[#f0d8d2] bg-[#faf8f5] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-[#8f493d]">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>Promo codes could not be loaded. {getErrorMessage(promoList.error, "Check your connection and try again.")}</p>
          </div>
          <button
            type="button"
            onClick={() => void promoList.refetch()}
            className="h-9 shrink-0 self-start rounded-lg border border-[#edd3cd] px-3 text-xs font-semibold text-[#8f493d] transition hover:bg-[#f1ece3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b5042] sm:self-auto"
          >
            Try again
          </button>
        </div>
      )}

      <section aria-label="Promo code summary" className="grid gap-3 sm:grid-cols-3">
        <PromoSummaryCard
          label="Total promo codes"
          value={promoList.data?.count ?? (promoList.isLoading ? <SkeletonLine label="Loading promo count" /> : "—")}
          supporting="Across all pages"
          icon={TicketPercent}
          tone="neutral"
        />
        <PromoSummaryCard
          label="Active on this page"
          value={promoList.isLoading ? <SkeletonLine label="Loading active promo count" /> : unavailableSummary ? "—" : activeOnPage}
          supporting={unavailableSummary ? "Could not load codes" : "Available and valid"}
          icon={Sparkles}
          tone="green"
        />
        <PromoSummaryCard
          label="Redemptions on this page"
          value={promoList.isLoading ? <SkeletonLine label="Loading redemptions" /> : unavailableSummary ? "—" : redemptionsOnPage}
          supporting={unavailableSummary ? "Could not load codes" : "Uses by listed codes"}
          icon={Users}
          tone="amber"
        />
      </section>

      {actionError && selectedPromoId === null && !promoToDelete && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-lg border border-[#f0d8d2] bg-[#faf8f5] px-4 py-3 text-sm text-[#8f493d]">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{actionError}</p>
          <button type="button" onClick={() => setActionError("")} className="shrink-0 text-xs font-semibold underline underline-offset-2">Dismiss</button>
        </div>
      )}

      <section aria-label="Promo codes" className="overflow-hidden rounded-lg border border-[#e3dbce] bg-white shadow-[0_1px_2px_rgba(34,48,37,0.03)]">
        <div className="space-y-4 border-b border-[#e3dbce] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-[-0.02em] text-[#1c1c1c]">All codes</h2>
              <p className="mt-1 text-xs text-[#6b6b6b]">
                Review, edit, and manage your promotional offers.
              </p>
            </div>
            <span className="self-start rounded-full bg-[#eeeee9] px-2.5 py-1 text-xs font-semibold text-[#6b6b6b] sm:self-auto">
              {filteredPromos.length} shown
            </span>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block min-w-0 lg:max-w-[360px] lg:flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6b6b6b]" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search promo codes"
                placeholder="Search code or description"
                className="h-10 w-full rounded-lg border border-[#e3dbce] bg-[#faf8f5] pl-9 pr-3 text-sm text-[#6b6b6b] outline-none transition placeholder:text-[#6b6b6b] focus:border-[#3f4a3c] focus:ring-3 focus:ring-[#3f4a3c]/10"
              />
            </label>
          </div>
        </div>

        {promoList.isLoading ? (
          <div role="status" aria-label="Loading promo codes" className="space-y-3 p-4 sm:p-5">
            <span className="sr-only">Loading promo codes…</span>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-lg border border-[#e3dbce] bg-[#faf8f5]" />
            ))}
          </div>
        ) : unavailableSummary ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-[#f1ece3] text-[#9b5042]">
              <AlertCircle className="size-4" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-[#6b6b6b]">Promo codes unavailable</p>
            <p className="mt-1 text-xs text-[#6b6b6b]">The promo code list could not be loaded. Check access and try again.</p>
            <button
              type="button"
              onClick={() => void promoList.refetch()}
              className="mt-3 text-xs font-semibold text-[#6b6b6b] underline-offset-2 hover:underline"
            >
              Reload promo codes
            </button>
          </div>
        ) : filteredPromos.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-[#eeeee9] text-[#6b6b6b]">
              <TicketPercent className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[#6b6b6b]">
              {promos.length === 0 ? "No promo codes yet" : "No matching codes"}
            </h3>
            <p className="mt-1 max-w-sm text-xs leading-5 text-[#6b6b6b]">
              {promos.length === 0
                ? "Create your first promo code to start offering discounts."
                : "Try another search term."}
            </p>
            {promos.length === 0 ? (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#b89b5e] px-3.5 text-xs font-semibold text-[#1c1c1c] hover:bg-[#a88b52]"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Create promo code
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 text-xs font-semibold text-[#6b6b6b] underline-offset-2 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3 p-4 sm:p-5">
            {filteredPromos.map((promo) => (
              <article
                key={promo.id}
                className="flex min-w-0 flex-col gap-4 rounded-lg border border-[#e3dbce] bg-white p-4 transition hover:border-[#e3dbce] hover:shadow-[0_4px_16px_rgba(34,48,37,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#eeeee9] text-[#6b6b6b]">
                    {promo.discount_type === "full" ? (
                      <Gift className="size-5" aria-hidden="true" />
                    ) : (
                      <BadgePercent className="size-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-mono text-sm font-bold tracking-[0.04em] text-[#1c1c1c]">{promo.code}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${promoStateClass(promo)}`}>
                        {getPromoStateLabel(promo)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-[#6b6b6b]">{formatPromoValue(promo)}</p>
                    {promo.description && (
                      <p className="mt-1 line-clamp-1 text-xs text-[#6b6b6b]">{promo.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#6b6b6b]">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5" aria-hidden="true" />
                        {promo.times_used} used
                        {promo.max_uses > 0 ? ` · ${promo.uses_remaining} left` : ""}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" aria-hidden="true" />
                        Until {formatDate(promo.valid_until)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 rounded-xl border border-[#e3dbce] bg-[#faf8f5] p-1.5 sm:shrink-0">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label={copiedCode === promo.code ? "Promo code copied" : `Copy ${promo.code}`}
                      onClick={() => void copyPromoCode(promo.code)}
                      className="grid size-9 place-items-center rounded-lg border border-[#e3dbce] bg-[#eeeee9] text-[#3f4a3c] transition hover:bg-[#eeeee9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c]"
                    >
                      {copiedCode === promo.code ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${promo.code}`}
                      onClick={() => openEditForm(promo)}
                      className="grid size-9 place-items-center rounded-lg border border-[#e3dbce] bg-white text-[#6b6b6b] shadow-[0_1px_2px_rgba(34,48,37,0.04)] transition hover:bg-[#faf8f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c]"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${promo.code}`}
                      onClick={() => setPromoToDelete(promo)}
                      className="grid size-9 place-items-center rounded-lg text-[#9b5042] transition hover:bg-[#f1ece3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b5042]"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label={`${promo.is_active ? "Deactivate" : "Activate"} ${promo.code}`}
                    disabled={updatePromo.isPending}
                    onClick={() => void togglePromo(promo)}
                    className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f4a3c] disabled:opacity-50 ${
                      promo.is_active
                        ? "border-[#f1d7d2] bg-[#faf8f5] text-[#9b5042] hover:bg-[#faf8f5]"
                        : "border-[#e3dbce] bg-[#eeeee9] text-[#3f4a3c] hover:bg-[#eeeee9]"
                    }`}
                  >
                    {promo.is_active ? <ArrowDownRight className="size-3.5" aria-hidden="true" /> : <ArrowUpRight className="size-3.5" aria-hidden="true" />}
                    {promo.is_active ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer className="flex flex-col gap-3 border-t border-[#e3dbce] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs text-[#6b6b6b]">
            {promoList.data
              ? `${promos.length} codes on this page · ${promoList.data.count} total`
              : unavailableSummary
                ? "Promo code totals unavailable"
                : <SkeletonLine label="Loading promo code totals" className="h-3 w-32" />}
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={!promoList.data?.previous || promoList.isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e3dbce] px-3 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              Previous
            </button>
            <span className="px-1 text-xs font-medium tabular-nums text-[#6b6b6b]">Page {page}</span>
            <button
              type="button"
              disabled={!promoList.data?.next || promoList.isFetching}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e3dbce] px-3 text-xs font-semibold text-[#6b6b6b] transition hover:bg-[#faf8f5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </footer>
      </section>

      <Dialog
        open={selectedPromoId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedPromoId(null);
        }}
      >
        <DialogContent
          aria-labelledby="promo-detail-title"
          showCloseButton={false}
          className="admin-content max-h-[calc(100dvh-2rem)] w-full max-w-2xl gap-0 overflow-y-auto rounded-xl border border-[#e3dbce] bg-white p-0 text-[#1c1c1c] shadow-[0_24px_70px_rgba(27,39,30,0.2)]"
        >
            <div className="flex items-start justify-between gap-4 border-b border-[#e3dbce] p-5 sm:p-6">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">Promo details</p>
                <h2 id="promo-detail-title" className="mt-1 truncate font-mono text-lg font-bold tracking-[0.03em] text-[#1c1c1c]">
                  {detailPromo?.code ?? <SkeletonLine label="Loading promo" />}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close promo details"
                onClick={() => setSelectedPromoId(null)}
                className="grid size-9 shrink-0 place-items-center rounded-lg text-[#6b6b6b] transition hover:bg-[#eeeee9] hover:text-[#1c1c1c]"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[min(70vh,680px)] space-y-5 overflow-y-auto p-5 sm:p-6">
              {promoDetail.isLoading ? (
                <div role="status" className="space-y-3">
                  <span className="sr-only">Loading promo details…</span>
                  <div className="h-16 animate-pulse rounded-lg bg-[#eeeee9]" />
                  <div className="h-24 animate-pulse rounded-lg bg-[#eeeee9]" />
                </div>
              ) : promoDetail.isError ? (
                <div role="alert" className="rounded-lg border border-[#f0d8d2] bg-[#faf8f5] p-4 text-sm text-[#8f493d]">
                  Promo details could not be loaded. {getErrorMessage(promoDetail.error, "Try again.")}
                  <button type="button" onClick={() => void promoDetail.refetch()} className="ml-2 font-semibold underline underline-offset-2">Retry</button>
                </div>
              ) : detailPromo ? (
                <>
                  {actionError && (
                    <div role="alert" className="flex items-start justify-between gap-3 rounded-lg border border-[#f0d8d2] bg-[#faf8f5] px-3 py-2.5 text-xs text-[#8f493d]">
                      <p>{actionError}</p>
                      <button type="button" onClick={() => setActionError("")} className="shrink-0 font-semibold underline underline-offset-2">Dismiss</button>
                    </div>
                  )}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg bg-[#faf8f5] p-3.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b6b6b]">Discount</p>
                      <p className="mt-1 text-sm font-semibold text-[#6b6b6b]">{formatPromoValue(detailPromo)}</p>
                    </div>
                    <div className="rounded-lg bg-[#faf8f5] p-3.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b6b6b]">Redemptions</p>
                      <p className="mt-1 text-sm font-semibold text-[#6b6b6b]">{detailPromo.times_used}{detailPromo.max_uses > 0 ? ` / ${detailPromo.max_uses}` : " total"}</p>
                    </div>
                    <div className="rounded-lg bg-[#faf8f5] p-3.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6b6b6b]">Status</p>
                      <p className="mt-1 text-sm font-semibold text-[#6b6b6b]">{getPromoStateLabel(detailPromo)}</p>
                    </div>
                  </div>
                  <div className="grid gap-3 text-xs sm:grid-cols-2">
                    <p><span className="font-semibold text-[#6b6b6b]">Valid from:</span> <span className="text-[#6b6b6b]">{formatDate(detailPromo.valid_from)}</span></p>
                    <p><span className="font-semibold text-[#6b6b6b]">Expires:</span> <span className="text-[#6b6b6b]">{formatDate(detailPromo.valid_until)}</span></p>
                    <p className="sm:col-span-2"><span className="font-semibold text-[#6b6b6b]">Description:</span> <span className="text-[#6b6b6b]">{detailPromo.description || "No description provided."}</span></p>
                    <p className="sm:col-span-2"><span className="font-semibold text-[#6b6b6b]">Created by:</span> <span className="text-[#6b6b6b]">{detailPromo.created_by_email || "Not provided"}</span></p>
                  </div>

                  <section aria-label="Promo code usage" className="overflow-hidden rounded-lg border border-[#e3dbce]">
                    <div className="flex items-center justify-between gap-3 border-b border-[#e3dbce] bg-[#faf8f5] px-4 py-3">
                      <div>
                        <h3 className="text-xs font-semibold text-[#6b6b6b]">Redemption history</h3>
                        <p className="mt-0.5 text-[10px] text-[#6b6b6b]">{usageData?.count ?? 0} recorded uses</p>
                      </div>
                      {promoUsage.isError && (
                        <button type="button" onClick={() => void promoUsage.refetch()} className="text-[10px] font-semibold text-[#6b6b6b] hover:underline">Retry</button>
                      )}
                    </div>
                    {promoUsage.isLoading ? (
                      <div role="status" className="space-y-2 p-4">
                        <span className="sr-only">Loading redemption history…</span>
                        <div className="h-8 animate-pulse rounded bg-[#eeeee9]" />
                        <div className="h-8 animate-pulse rounded bg-[#eeeee9]" />
                      </div>
                    ) : promoUsage.isError ? (
                      <p role="alert" className="p-4 text-xs text-[#8f493d]">
                        Could not load redemption history. {getErrorMessage(promoUsage.error, "Please try again.")}
                      </p>
                    ) : usageData?.results.length ? (
                      <div className="divide-y divide-[#eff0eb]">
                        {usageData.results.map((usage) => (
                          <article key={usage.id ?? usage.booking_reference} className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#6b6b6b]">{usage.guest_name}</p>
                              <p className="mt-0.5 truncate text-[10px] text-[#6b6b6b]">{usage.property_name} · {usage.booking_reference}</p>
                            </div>
                            <time className="shrink-0 text-[10px] text-[#6b6b6b]">{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(usage.used_at))}</time>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="px-4 py-8 text-center">
                        <p className="text-xs font-semibold text-[#6b6b6b]">No redemptions yet</p>
                        <p className="mt-1 text-[10px] text-[#6b6b6b]">Usage will appear here after this code is redeemed.</p>
                      </div>
                    )}
                    {usageData && (usageData.previous || usageData.next) && (
                      <div className="flex items-center justify-between border-t border-[#e3dbce] px-4 py-2.5">
                        <button
                          type="button"
                          disabled={!usageData.previous || promoUsage.isFetching}
                          onClick={() => setUsagePage((current) => Math.max(1, current - 1))}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6b6b6b] disabled:opacity-40"
                        >
                          <ChevronLeft className="size-3" aria-hidden="true" /> Previous
                        </button>
                        <span className="text-[10px] text-[#6b6b6b]">Page {usagePage}</span>
                        <button
                          type="button"
                          disabled={!usageData.next || promoUsage.isFetching}
                          onClick={() => setUsagePage((current) => current + 1)}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#6b6b6b] disabled:opacity-40"
                        >
                          Next <ChevronRight className="size-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </section>
                </>
              ) : null}
            </div>

            {detailPromo && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e3dbce] bg-[#faf8f5] px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setPromoToDelete(detailPromo)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#9b5042] transition hover:bg-[#f1ece3]"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Delete
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={updatePromo.isPending}
                    onClick={() => void togglePromo(detailPromo)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e3dbce] px-3 text-xs font-semibold text-[#6b6b6b] disabled:opacity-50"
                  >
                    {detailPromo.is_active ? <ArrowDownRight className="size-3.5" aria-hidden="true" /> : <ArrowUpRight className="size-3.5" aria-hidden="true" />}
                    {detailPromo.is_active ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(detailPromo)}
                    className="h-9 rounded-lg bg-[#b89b5e] px-3.5 text-xs font-semibold text-[#1c1c1c] transition hover:bg-[#a88b52]"
                  >
                    Edit code
                  </button>
                </div>
              </div>
            )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(promoToDelete)}
        onOpenChange={(open) => {
          if (!open && !deletePromo.isPending) setPromoToDelete(null);
        }}
      >
        <AlertDialogContent className="admin-content w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-xl border border-[#e3dbce] bg-white p-0 text-[#1c1c1c] shadow-[0_24px_70px_rgba(27,39,30,0.2)]">
          <AlertDialogHeader className="gap-1 p-6 text-left">
            <AlertDialogTitle className="text-lg font-semibold tracking-[-0.025em] text-[#1c1c1c]">
              Delete promo code?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-5 text-[#6b6b6b]">
              {promoToDelete
                ? `${promoToDelete.code} will be permanently deleted. This cannot be undone.`
                : "This promo code will be permanently deleted."}
            </AlertDialogDescription>
            {actionError && (
              <p role="alert" className="mt-2 text-xs leading-5 text-[#9b5042]">{actionError}</p>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter className="mx-0 mb-0 flex-col-reverse rounded-none border-t border-[#e3dbce] bg-[#faf8f5] p-4 sm:flex-row">
            <AlertDialogCancel
              disabled={deletePromo.isPending}
              className="border-[#e3dbce] text-[#6b6b6b] hover:bg-[#eeeee9]"
            >
              Keep code
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deletePromo.isPending}
              onClick={() => void handleDelete()}
              className="bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600/30"
            >
              {deletePromo.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              Delete code
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
