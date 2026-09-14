import { PAYMENT_STATUS_CLASS } from "@/data/payments";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types/payment.types";

export default function StatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize",
        PAYMENT_STATUS_CLASS[status],
      )}
    >
      {status}
    </span>
  );
}
