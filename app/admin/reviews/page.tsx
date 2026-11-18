// import { createFileRoute } from "@tanstack/react-router";
"use client";

import { LoadingSkeleton, SkeletonLine } from "@/components/ui/loading-skeleton";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Building2,
  CalendarDays,
  MapPin,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useProperties, useReviews } from "@/hooks/useProperty";
import type { PropertyReview, ReviewPayload } from "@/types/review.types";

type Review = PropertyReview;

type ReviewForm = Omit<ReviewPayload, "avatar" | "property"> & {
  property: number | "";
  avatar: string;
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

const emptyForm: ReviewForm = {
  property: "",
  reviewer_name: "",
  rating: 4,
  comment: "",
  avatar: "",
  country: "",
};

export default function ReviewsPage() {
  const { useGetReviews, useCreateReview, useUpdateReview, useDeleteReview } = useReviews();
  const reviewsQuery = useGetReviews();
  const propertiesQuery = useProperties();
  const createReview = useCreateReview();
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();
  const reviews = useMemo(() => reviewsQuery.data?.results ?? [], [reviewsQuery.data?.results]);
  const properties = propertiesQuery.data?.results ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mode, setMode] = useState<"idle" | "create" | "edit">("idle");
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<Review | null>(null);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  const selected = reviews.find((review) => review.id === selectedId) ?? null;

  const filtered = useMemo(
    () =>
      reviews.filter((r) => {
        const q = search.toLowerCase();
        const matches =
          !q ||
          r.property_name.toLowerCase().includes(q) ||
          r.reviewer_name.toLowerCase().includes(q) ||
          r.country.toLowerCase().includes(q);
        const ratingOk =
          ratingFilter === "all" ||
          (ratingFilter === "4plus" && r.rating >= 4) ||
          (ratingFilter === "3plus" && r.rating >= 3) ||
          (ratingFilter === "below3" && r.rating < 3);
        return matches && ratingOk;
      }),
    [reviews, search, ratingFilter],
  );

  const startCreate = () => {
    setForm({ ...emptyForm, property: properties[0]?.id ?? "" });
    setMode("create");
    setSelectedId(null);
    setConfirmDelete(null);
  };

  const startEdit = (r: Review) => {
    setForm({
      property: r.property,
      reviewer_name: r.reviewer_name,
      rating: r.rating,
      comment: r.comment,
      avatar: r.avatar ?? "",
      country: r.country,
    });
    setMode("edit");
    setSelectedId(r.id);
    setConfirmDelete(null);
  };

  const cancel = () => setMode("idle");

  const save = async () => {
    if (form.property === "") return;

    const payload: ReviewPayload = {
      ...form,
      property: form.property,
      avatar: form.avatar,
    };

    try {
      if (mode === "create") {
        const createdReview = await createReview.mutateAsync(payload);
        setSelectedId(createdReview.id);
      } else if (mode === "edit" && selected) {
        await updateReview.mutateAsync({ id: selected.id, payload });
      } else {
        return;
      }

      setMode("idle");
    } catch (error) {
      toast.error("Unable to save review", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteReview.mutateAsync(confirmDelete.id);
      if (selectedId === confirmDelete.id) setSelectedId(null);
      setConfirmDelete(null);
      setMode("idle");
    } catch (error) {
      toast.error("Unable to delete review", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const requestDelete = (review: Review) => {
    setConfirmDelete(review);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const ratingStars = (rating: number) => {
    const full = Math.floor(rating);
    return "★".repeat(full) + (rating - full >= 0.5 ? "½" : "") + "☆".repeat(5 - full - (rating - full >= 0.5 ? 1 : 0));
  };

  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
    : 0;
  const propertyCount = new Set(reviews.map((review) => review.property)).size;
  const isSaving = createReview.isPending || updateReview.isPending;
  const field =
    "w-full rounded-lg border border-[#e5e7df] bg-white px-3.5 py-2.5 text-sm text-[#39483d] outline-none transition placeholder:text-[#a0a59d] focus:border-[#9aaa99] focus:ring-3 focus:ring-[#52725d]/10";
  const label = "mb-1.5 block text-xs font-semibold text-[#667268]";

  return (
    <div className="admin-page mx-auto w-full max-w-[1440px] space-y-6 pb-10 text-[#29382f] sm:space-y-7">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-medium text-[#78847a]">
            Admin <span className="mx-1.5 text-[#b8bdb5]">/</span> Reviews
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.04em] sm:text-[32px]">
            Guest reviews
          </h1>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-[#758077]">
            Read feedback, track guest sentiment, and manage property reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#385b43] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2f4d38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#385b43]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Add review
        </button>
      </header>

      <section aria-label="Review summary" className="grid gap-3 sm:grid-cols-3">
        <article className="flex items-center gap-3.5 rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#f3f4ee] text-[#64725e]">
            <MessageSquareText className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#7b857c]">Total reviews</p>
            <p className="mt-0.5 text-xl font-semibold tracking-[-0.03em] text-[#344239]">{reviews.length}</p>
          </div>
        </article>
        <article className="flex items-center gap-3.5 rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#fbf4e5] text-[#b0802a]">
            <Star className="size-5 fill-current" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#7b857c]">Average rating</p>
            <p className="mt-0.5 flex items-baseline gap-1.5 text-xl font-semibold tracking-[-0.03em] text-[#344239]">
              {averageRating.toFixed(1)}
              <span className="text-xs font-medium tracking-normal text-[#92998f]">/ 5.0</span>
            </p>
          </div>
        </article>
        <article className="flex items-center gap-3.5 rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#edf2eb] text-[#52705a]">
            <Building2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-medium text-[#7b857c]">Properties reviewed</p>
            <p className="mt-0.5 text-xl font-semibold tracking-[-0.03em] text-[#344239]">{propertyCount}</p>
          </div>
        </article>
      </section>

      {confirmDelete && (
        <div role="alertdialog" aria-labelledby="delete-review-title" className="flex flex-col gap-4 rounded-lg border border-[#f0d8d2] bg-white p-4 shadow-[0_4px_18px_rgba(34,48,37,0.06)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#fbefec] text-[#9b5042]">
              <Trash2 className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p id="delete-review-title" className="text-sm font-semibold text-[#344239]">
                Delete review by {confirmDelete.reviewer_name}?
              </p>
              <p className="mt-1 text-xs leading-5 text-[#758077]">
                This review will be permanently removed. This action cannot be undone.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center justify-end gap-2 sm:pl-4">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="h-9 rounded-lg border border-[#e1e4dc] px-3.5 text-xs font-semibold text-[#526056] transition hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
            >
              Keep review
            </button>
            <button
              type="button"
              onClick={doDelete}
              disabled={deleteReview.isPending}
              className="h-9 rounded-lg bg-red-600 px-3.5 text-xs font-semibold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleteReview.isPending ? "Deleting…" : "Delete review"}
            </button>
          </div>
        </div>
      )}

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)]">
        <section aria-label="Review list" className="min-w-0 overflow-hidden rounded-lg border border-[#e9e7df] bg-white shadow-[0_1px_2px_rgba(34,48,37,0.03)]">
          <div className="space-y-4 border-b border-[#eff0eb] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold tracking-[-0.02em] text-[#344239]">All reviews</h2>
                <p className="mt-1 text-xs text-[#879087]">Browse and select a review to see its details.</p>
              </div>
              <span className="shrink-0 rounded-full bg-[#f2f4f0] px-2.5 py-1 text-xs font-semibold text-[#647268]">
                {filtered.length} shown
              </span>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <label className="relative block min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#92998f]" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search reviews"
                  className="h-10 w-full rounded-lg border border-[#e5e7df] bg-[#fcfcfa] pl-9 pr-3 text-sm text-[#39483d] outline-none transition placeholder:text-[#a0a59d] focus:border-[#9aaa99] focus:ring-3 focus:ring-[#52725d]/10"
                  placeholder="Search reviewer, property, or country"
                />
              </label>
              <select
                aria-label="Filter reviews by rating"
                value={ratingFilter}
                onChange={(event) => setRatingFilter(event.target.value)}
                className="h-10 rounded-lg border border-[#e5e7df] bg-white px-3 text-sm font-medium text-[#536056] outline-none transition focus:border-[#9aaa99] focus:ring-3 focus:ring-[#52725d]/10 sm:w-40"
              >
                <option value="all">All ratings</option>
                <option value="4plus">4.0 and up</option>
                <option value="3plus">3.0 and up</option>
                <option value="below3">Below 3.0</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 p-3 sm:p-4">
            {reviewsQuery.isLoading ? (
              <LoadingSkeleton label="Loading reviews" variant="list" />
            ) : reviewsQuery.isError ? (
              <div role="alert" className="px-5 py-12 text-center">
                <p className="text-sm font-semibold text-[#39483d]">Unable to load reviews</p>
                <p className="mt-1 text-xs text-[#879087]">{reviewsQuery.error.message}</p>
                <button
                  type="button"
                  onClick={() => void reviewsQuery.refetch()}
                  className="mt-3 text-xs font-semibold text-[#526b59] underline-offset-2 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-12 text-center">
                <span className="grid size-11 place-items-center rounded-full bg-[#f1f3ee] text-[#718071]">
                  <MessageSquareText className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-[#39483d]">
                  {reviews.length === 0 ? "No reviews yet" : "No matching reviews"}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#879087]">
                  {reviews.length === 0
                    ? "Reviews will appear here when guests share their experience."
                    : "Try another search or choose a different rating range."}
                </p>
                {reviews.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setRatingFilter("all");
                    }}
                    className="mt-3 text-xs font-semibold text-[#526b59] underline-offset-2 hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              filtered.map((review) => {
                const isSelected = review.id === selectedId;
                return (
                  <button
                    key={review.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedId(review.id);
                      setMode("idle");
                      setConfirmDelete(null);
                    }}
                    className={`block w-full rounded-lg border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d] ${
                      isSelected
                        ? "border-[#9aaa99] bg-[#f8faf6] shadow-[0_2px_8px_rgba(34,48,37,0.05)]"
                        : "border-[#ecece6] bg-white hover:border-[#d7dfd4] hover:bg-[#fcfcfa]"
                    }`}
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {review.avatar ? (
                          <Image
                            src={review.avatar}
                            alt=""
                            width={44}
                            height={44}
                            loading="lazy"
                            className="size-11 shrink-0 rounded-full object-cover ring-1 ring-black/5"
                          />
                        ) : (
                          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#edf2eb] text-sm font-semibold text-[#45634b]">
                            {review.reviewer_name.slice(0, 1)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#344239]">{review.reviewer_name}</p>
                          <p className="mt-0.5 truncate text-xs text-[#879087]">
                            {review.country || "Guest"}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#fbf4e5] px-2 py-1 text-xs font-semibold text-[#946b26]">
                        <Star className="size-3.5 fill-current" aria-hidden="true" />
                        {review.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm leading-5 text-[#5f6b61]">{review.comment}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[#eff0eb] pt-3 text-xs text-[#7b857c]">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Building2 className="size-3.5 shrink-0 text-[#92998f]" aria-hidden="true" />
                        <span className="truncate">{review.property_name}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-[#92998f]" aria-hidden="true" />
                        {fmtDate(review.created_at)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
          <div className="border-t border-[#eff0eb] px-4 py-3 text-xs text-[#879087] sm:px-5">
            Showing {filtered.length} of {reviews.length} reviews
          </div>
        </section>

        <aside aria-label={mode === "idle" ? "Review details" : "Review editor"} className="min-w-0 overflow-hidden rounded-lg border border-[#e9e7df] bg-white shadow-[0_1px_2px_rgba(34,48,37,0.03)] lg:sticky lg:top-5">
          {mode === "idle" ? (
            selected ? (
              <>
                <div className="flex items-center justify-between border-b border-[#eff0eb] px-5 py-4">
                  <div>
                    <h2 className="text-sm font-semibold text-[#344239]">Review details</h2>
                    <p className="mt-0.5 text-xs text-[#879087]">Full guest feedback and listing information</p>
                  </div>
                  <span className="rounded-full bg-[#f2f4f0] px-2.5 py-1 text-[11px] font-semibold text-[#647268]">Guest review</span>
                </div>
                <div className="space-y-5 p-5">
                  <div className="flex items-center gap-3.5">
                    {selected.avatar ? (
                      <Image
                        src={selected.avatar}
                        alt=""
                        width={56}
                        height={56}
                        className="size-14 shrink-0 rounded-full object-cover ring-1 ring-black/5"
                      />
                    ) : (
                      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#edf2eb] text-base font-semibold text-[#45634b]">
                        {selected.reviewer_name.slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold tracking-[-0.02em] text-[#344239]">{selected.reviewer_name}</h3>
                      <p className="mt-1 truncate text-sm text-[#879087]">
                        {selected.country || "Guest"}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#fbf8ef] p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8e7950]">Guest rating</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-2xl font-semibold tracking-[-0.04em] text-[#344239]">{selected.rating.toFixed(1)}</span>
                      <span className="text-xs text-[#879087]">out of 5</span>
                    </div>
                    <p className="mt-1 text-lg leading-none text-[#c28b2c]" aria-label={`${selected.rating} out of 5 stars`}>
                      {ratingStars(selected.rating)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#92998f]">Guest comment</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#526056]">{selected.comment || "No written feedback provided."}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-[#eff0eb] pt-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#92998f]">Property</p>
                      <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-medium text-[#526056]">
                        <Building2 className="size-3.5 shrink-0 text-[#92998f]" aria-hidden="true" />
                        <span className="truncate">{selected.property_name}</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#92998f]">Submitted</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#526056]">
                        <CalendarDays className="size-3.5 shrink-0 text-[#92998f]" aria-hidden="true" />
                        {fmtDateTime(selected.created_at)}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#92998f]">Guest location</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#526056]">
                        <MapPin className="size-3.5 text-[#92998f]" aria-hidden="true" />
                        {selected.country}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-[#eff0eb] pt-4">
                    <button
                      type="button"
                      onClick={() => startEdit(selected)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#385b43] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2f4d38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#385b43]"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      Edit review
                    </button>
                    <button
                      type="button"
                      onClick={() => requestDelete(selected)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#f0d8d2] px-3.5 text-xs font-semibold text-[#9b5042] transition hover:bg-[#fbf1ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b5042]"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-[#f1f3ee] text-[#718071]">
                  <MessageSquareText className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-sm font-semibold text-[#39483d]">Select a review</h2>
                <p className="mt-1 max-w-xs text-xs leading-5 text-[#879087]">
                  Choose a review from the list to see its full details and manage it.
                </p>
              </div>
            )
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-[#eff0eb] px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#344239]">
                    {mode === "create" ? "Create a review" : "Edit review"}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#879087]">
                    {mode === "create" ? "Add guest feedback to the directory." : "Update the review details below."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={cancel}
                  aria-label="Close review editor"
                  className="grid size-8 place-items-center rounded-lg text-[#7b857c] transition hover:bg-[#f1f3ee] hover:text-[#344239] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-4 p-5">
                <div className="flex items-center gap-3 rounded-lg bg-[#f8f9f6] p-3">
                  {form.avatar ? (
                    <Image
                      src={form.avatar}
                      alt=""
                      width={44}
                      height={44}
                      className="size-11 shrink-0 rounded-full object-cover ring-1 ring-black/5"
                    />
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e8eee6] text-sm font-semibold text-[#45634b]">
                      {form.reviewer_name.slice(0, 1) || "?"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#39483d]">{form.reviewer_name || "Guest name"}</p>
                    <p className="truncate text-xs text-[#879087]">{form.country || "Guest location"}</p>
                  </div>
                </div>
                <div>
                  <label className={label} htmlFor="reviewer-name">Reviewer name</label>
                  <input
                    id="reviewer-name"
                    className={field}
                    placeholder="Guest name"
                    value={form.reviewer_name}
                    onChange={(event) => setForm({ ...form, reviewer_name: event.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={label} htmlFor="review-country">Country</label>
                    <input
                      id="review-country"
                      className={field}
                      placeholder="Country"
                      value={form.country}
                      onChange={(event) => setForm({ ...form, country: event.target.value })}
                    />
                  </div>
                  <div>
                    <label className={label} htmlFor="review-property">Property</label>
                    {propertiesQuery.isLoading ? (
                      <SkeletonLine label="Loading properties" className="h-10 w-full" />
                    ) : <select
                      id="review-property"
                      className={field}
                      value={form.property}
                      disabled={propertiesQuery.isLoading || propertiesQuery.isError}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          property: event.target.value ? Number(event.target.value) : "",
                        })
                      }
                    >
                      <option value="" disabled>
                        Select a property
                      </option>
                      {selected &&
                        !properties.some((property) => property.id === selected.property) && (
                          <option value={selected.property}>{selected.property_name}</option>
                        )}
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>{property.name}</option>
                      ))}
                    </select>}
                    {propertiesQuery.isError ? (
                      <p role="alert" className="mt-1 text-xs text-red-600">
                        Unable to load properties for this review.
                      </p>
                    ) : null}
                    {!propertiesQuery.isLoading && !propertiesQuery.isError && properties.length === 0 ? (
                      <p className="mt-1 text-xs text-[#879087]">
                        Create a property before adding a review.
                      </p>
                    ) : null}
                  </div>
                </div>
                <div>
                  <label className={label} htmlFor="review-avatar">Avatar URL</label>
                  <input
                    id="review-avatar"
                    className={field}
                    placeholder="https://example.com/avatar.jpg"
                    value={form.avatar}
                    onChange={(event) => setForm({ ...form, avatar: event.target.value })}
                  />
                </div>
                <div>
                  <label className={label} htmlFor="review-rating">Rating</label>
                  <div className="flex items-center gap-3 rounded-lg border border-[#e5e7df] bg-[#fcfcfa] px-3.5 py-2.5">
                    <input
                      id="review-rating"
                      type="range"
                      min={0}
                      max={5}
                      step={0.1}
                      value={form.rating}
                      onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}
                      className="min-w-0 flex-1 accent-[#52725d]"
                    />
                    <span className="w-16 shrink-0 text-right text-sm font-semibold tabular-nums text-[#526056]">
                      {form.rating.toFixed(1)} <span className="font-normal text-[#92998f]">/ 5</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-none text-[#c28b2c]" aria-label={`${form.rating} out of 5 stars`}>
                    {ratingStars(form.rating)}
                  </p>
                </div>
                <div>
                  <label className={label} htmlFor="review-comment">Guest comment</label>
                  <textarea
                    id="review-comment"
                    rows={5}
                    className={`${field} resize-y leading-5`}
                    placeholder="Write the guest's review…"
                    value={form.comment}
                    onChange={(event) => setForm({ ...form, comment: event.target.value })}
                  />
                </div>
                <div>
                  <p className={label}>Review date</p>
                  <div className="flex items-center gap-2 rounded-lg border border-[#eff0eb] bg-[#f8f9f6] px-3.5 py-2.5 text-sm text-[#667268]">
                    <CalendarDays className="size-4 text-[#92998f]" aria-hidden="true" />
                    {mode === "create" ? "Today, when saved" : selected ? fmtDateTime(selected.created_at) : "—"}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-[#eff0eb] bg-[#fbfbf9] px-5 py-4">
                <button
                  type="button"
                  onClick={cancel}
                  className="inline-flex h-9 items-center rounded-lg border border-[#e1e4dc] px-3.5 text-xs font-semibold text-[#526056] transition hover:bg-[#f1f3ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={
                    !form.reviewer_name.trim() ||
                    form.property === "" ||
                    isSaving
                  }
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#385b43] px-4 text-xs font-semibold text-white transition hover:bg-[#2f4d38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#385b43] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {isSaving ? null : mode === "create" ? <Plus className="size-3.5" aria-hidden="true" /> : <Pencil className="size-3.5" aria-hidden="true" />}
                  {isSaving ? "Saving…" : mode === "create" ? "Create review" : "Save changes"}
                </button>
              </div>
            </>
          )}
        </aside>
      </div>

    </div>
  );
}
