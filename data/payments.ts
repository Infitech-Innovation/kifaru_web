import type { PaymentStatus } from "@/types/payment";

export type PaymentSummaryKey = "paid" | "due" | "issues";

export type PaymentSummaryConfig = {
  key: PaymentSummaryKey;
  label: string;
};

export const PAYMENT_SUMMARY_CONFIG: PaymentSummaryConfig[] = [
  { key: "paid", label: "Paid" },
  { key: "due", label: "Full Payment Due" },
  { key: "issues", label: "Issues" },
];

export const PAYMENT_STATUS_CLASS: Record<PaymentStatus, string> = {
  completed: "border-[color:color-mix(in_srgb,var(--kifaru-nature)_28%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-nature)_10%,transparent)] text-[var(--kifaru-nature)]",
  pending: "border-[color:color-mix(in_srgb,var(--kifaru-accent)_35%,transparent)] bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]",
  failed: "border-[color:color-mix(in_srgb,var(--kifaru-danger)_35%,transparent)] bg-[color:color-mix(in_srgb,var(--kifaru-danger)_10%,transparent)] text-[var(--kifaru-danger)]",
};
