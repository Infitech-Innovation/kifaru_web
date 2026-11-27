"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAdminBookings } from "@/hooks/useAdminBookings";
import { paymentApi } from "@/services/payment.endpoints";
import type { PaymentRecord, PaymentRecordPayload, ManualPaymentMethod, ManualPaymentStatus } from "@/types/payment.types";

const inputClass = "w-full rounded-lg border border-[#e3dbce] bg-white px-3 py-2 text-sm";

type FormValues = { booking: string; payment_method: ManualPaymentMethod; amount: string; currency: string; prepayment_amount: string; remaining_amount: string; bank_transfer_reference: string; mpesa_receipt_number: string; mpesa_phone_number: string; payment_status: ManualPaymentStatus; notes: string };

function PaymentForm({ initial, id, onClose }: { initial?: PaymentRecord; id?: number; onClose: () => void }) {
  const bookings = useAdminBookings();
  const [values, setValues] = useState<FormValues>({
    booking: initial ? String(initial.booking) : "", payment_method: initial?.payment_method ?? "bank_transfer",
    amount: initial?.amount ?? "", currency: initial?.currency ?? "EUR", prepayment_amount: initial?.prepayment_amount ?? "",
    remaining_amount: initial?.remaining_amount ?? "", bank_transfer_reference: initial?.bank_transfer_reference ?? "",
    mpesa_receipt_number: initial?.mpesa_receipt_number ?? "", mpesa_phone_number: initial?.mpesa_phone_number ?? "",
    payment_status: initial?.payment_status ?? "pending", notes: initial?.notes ?? "",
  });
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (payload: PaymentRecordPayload) => id === undefined ? paymentApi.record(payload) : paymentApi.update(id, payload),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["admin", "payments"] }),
        client.invalidateQueries({ queryKey: ["admin", "bookings"] }),
        client.invalidateQueries({ queryKey: ["reports"] }),
      ]);
      onClose();
    },
  });
  const set = (key: keyof FormValues, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: PaymentRecordPayload = {
      booking: Number(values.booking), payment_method: values.payment_method, amount: values.amount,
      currency: values.currency, payment_status: values.payment_status, notes: values.notes,
      ...(values.prepayment_amount ? { prepayment_amount: values.prepayment_amount } : {}),
      ...(values.remaining_amount ? { remaining_amount: values.remaining_amount } : {}),
      ...(values.payment_method === "bank_transfer" ? { bank_transfer_reference: values.bank_transfer_reference } : { mpesa_receipt_number: values.mpesa_receipt_number, mpesa_phone_number: values.mpesa_phone_number }),
    };
    mutation.mutate(payload);
  };
  const field = (label: string, key: keyof FormValues, options: { required?: boolean; type?: string; min?: string; step?: string } = {}) => (
    <label className="space-y-1 text-sm"><span>{label}</span><input className={inputClass} value={values[key]} onChange={(e) => set(key, e.target.value)} {...options} /></label>
  );
  return <form onSubmit={submit} className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm">
        <span>Booking reference</span>
        <select className={inputClass} value={values.booking} onChange={(e) => {
          const bookingId = e.target.value;
          const booking = bookings.data?.find((item) => String(item.id) === bookingId);
          setValues((current) => ({ ...current, booking: bookingId, amount: booking?.total_amount ?? current.amount }));
        }} required disabled={bookings.isPending || bookings.isError}>
          <option value="">{bookings.isPending ? "Loading bookings…" : "Select a booking"}</option>
          {initial && !bookings.data?.some((booking) => booking.id === initial.booking) && <option value={initial.booking}>Booking #{initial.booking} (reference unavailable)</option>}
          {bookings.data?.map((booking) => <option key={booking.id} value={booking.id}>{booking.booking_reference}</option>)}
        </select>
        {bookings.isError && <span role="alert" className="block text-red-700">Unable to load bookings. <button type="button" className="underline" onClick={() => void bookings.refetch()}>Try again</button></span>}
        {!bookings.isPending && !bookings.isError && !bookings.data?.length && <span className="block text-[#6b6b6b]">No bookings available.</span>}
      </label>
      <label className="space-y-1 text-sm"><span>Payment method</span><select className={inputClass} value={values.payment_method} onChange={(e) => set("payment_method", e.target.value)}><option value="bank_transfer">Bank transfer</option><option value="mpesa">M-Pesa</option></select></label>
      {field("Amount", "amount", { required: true, type: "number", min: "0", step: "0.01" })}
      {field("Currency", "currency", { required: true })}
      {field("Prepayment amount", "prepayment_amount", { type: "number", min: "0", step: "0.01" })}
      {field("Remaining amount", "remaining_amount", { type: "number", min: "0", step: "0.01" })}
      {values.payment_method === "bank_transfer" ? field("Bank transfer reference", "bank_transfer_reference") : <>{field("M-Pesa receipt number", "mpesa_receipt_number")}{field("M-Pesa phone number", "mpesa_phone_number")}</>}
      <label className="space-y-1 text-sm"><span>Status</span><select className={inputClass} value={values.payment_status} onChange={(e) => set("payment_status", e.target.value)}><option value="pending">Pending</option><option value="partial">Partial</option><option value="completed">Completed</option><option value="refunded">Refunded</option></select></label>
    </div>
    <label className="block space-y-1 text-sm"><span>Notes</span><textarea className={inputClass} rows={3} value={values.notes} onChange={(e) => set("notes", e.target.value)} /></label>
    {mutation.isError && <p role="alert" className="text-sm text-red-700">{getApiErrorMessage(mutation.error, "Unable to save payment.")}</p>}
    <div className="flex justify-end gap-2"><button type="button" disabled={mutation.isPending} onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">Cancel</button><button disabled={mutation.isPending || bookings.isPending || bookings.isError || !values.booking} className="rounded-lg bg-[#3f4a3c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{mutation.isPending ? "Saving…" : "Save payment"}</button></div>
  </form>;
}

export default function PaymentDialog({ id, onClose }: { id?: number; onClose: () => void }) {
  const details = useQuery({ queryKey: ["admin", "payment", id], queryFn: ({ signal }) => paymentApi.getById(id!, signal), enabled: id !== undefined, retry: false });
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogTitle>{id === undefined ? "Record payment" : "Update payment"}</DialogTitle><DialogDescription>Enter the payment details received for this booking.</DialogDescription>{id !== undefined && details.isPending ? <p>Loading payment…</p> : details.isError ? <div role="alert"><p>{getApiErrorMessage(details.error, "Unable to load payment.")}</p><button type="button" onClick={() => void details.refetch()} className="mt-2 underline">Try again</button></div> : details.data && (!["bank_transfer", "mpesa"].includes(details.data.payment_method) || !["pending", "partial", "completed", "refunded"].includes(details.data.payment_status)) ? <p>This payment method or status cannot be edited here.</p> : <PaymentForm initial={details.data} id={id} onClose={onClose} />}</DialogContent></Dialog>;
}
