// import { createFileRoute } from "@tanstack/react-router";
"use client";

import { useMemo, useState } from "react";
import avatar1 from "@/public/images/Victor.webp";
import avatar2 from "@/public/images/Victor.webp"
import avatar3 from "@/public/images/Victor.webp"
import avatar4 from "@/public/images/Victor.webp"
import avatar5 from "@/public/images/Victor.webp"
import Image, { StaticImageData } from "next/image";

type Review = {
  id: number;
  property: number;
  property_name: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  avatar: string | StaticImageData;
  country: string;
  created_at: string;
};

type ReviewForm = Pick<
  Review,
  "property_name" | "reviewer_name" | "rating" | "comment" | "avatar" | "country"
>;

const SEED: Review[] = [
  {
    id: 1,
    property: 1,
    property_name: "Cedar Loft",
    reviewer_name: "Mara Ellison",
    rating: 4.9,
    comment:
      "Spotless, quiet, and the light in the morning is unreal. Checked in late and everything was ready. Would absolutely book again.",
    avatar: avatar1,
    country: "United States",
    created_at: "2026-03-14T11:50:00Z",
  },
  {
    id: 2,
    property: 2,
    property_name: "The Nook",
    reviewer_name: "Tomás Rivera",
    rating: 3.8,
    comment:
      "Cozy and central, though street noise carries on weekends. Host responded within minutes each time.",
    avatar: avatar2,
    country: "Austria",
    created_at: "2026-03-12T08:20:00Z",
  },
  {
    id: 3,
    property: 3,
    property_name: "Willow House",
    reviewer_name: "Ines Kaur",
    rating: 5.0,
    comment:
      "Best stay of the year. The garden room at dusk is worth the trip alone. Impeccably clean.",
    avatar: avatar3,
    country: "India",
    created_at: "2026-03-09T15:02:00Z",
  },
  {
    id: 4,
    property: 4,
    property_name: "Harbor Studio",
    reviewer_name: "Ben Okafor",
    rating: 2.5,
    comment:
      "Great location but the water pressure was poor and the listing photos oversell the space.",
    avatar: avatar4,
    country: "Nigeria",
    created_at: "2026-03-05T19:41:00Z",
  },
  {
    id: 5,
    property: 1,
    property_name: "Cedar Loft",
    reviewer_name: "Sofia Lindqvist",
    rating: 4.2,
    comment:
      "Warm, minimal, and very well stocked. The check-in lockbox was a little finicky in the rain.",
    avatar: avatar5,
    country: "Sweden",
    created_at: "2026-03-01T10:15:00Z",
  },
];

const COUNTRY_FLAGS: Record<string, string> = {
  "United States": "🇺🇸",
  Austria: "🇦🇹",
  India: "🇮🇳",
  Nigeria: "🇳🇬",
  Sweden: "🇸🇪",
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
  property_name: "",
  reviewer_name: "",
  rating: 4,
  comment: "",
  avatar: "",
  country: "",
};

const avatarUrlValue = (avatar: ReviewForm["avatar"]) =>
  typeof avatar === "string" && !avatar.startsWith("/") ? avatar : "";


export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(SEED);
  const [selectedId, setSelectedId] = useState<number | null>(SEED[0]?.id ?? null);
  const [mode, setMode] = useState<"idle" | "create" | "edit">("idle");
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<Review | null>(null);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  const selected = reviews.find((r) => r.id === selectedId) ?? null;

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
    [reviews, search, ratingFilter]
  );

  const startCreate = () => {
    setForm(emptyForm);
    setMode("create");
    setSelectedId(null);
    setConfirmDelete(null);
  };

  const startEdit = (r: Review) => {
    setForm({
      property_name: r.property_name,
      reviewer_name: r.reviewer_name,
      rating: r.rating,
      comment: r.comment,
      avatar: r.avatar,
      country: r.country,
    });
    setMode("edit");
    setSelectedId(r.id);
    setConfirmDelete(null);
  };

  const cancel = () => setMode("idle");

  const save = () => {
    if (mode === "create") {
      const id = Math.max(0, ...reviews.map((r) => r.id)) + 1;
      setReviews([
        {
          id,
          property: id,
          ...form,
          created_at: new Date().toISOString(),
        },
        ...reviews,
      ]);
      setSelectedId(id);
    } else if (mode === "edit" && selected) {
      setReviews(
        reviews.map((r) => (r.id === selected.id ? { ...r, ...form } : r))
      );
    }
    setMode("idle");
  };

  const doDelete = () => {
    if (!confirmDelete) return;
    const remaining = reviews.filter((r) => r.id !== confirmDelete.id);
    setReviews(remaining);
    if (selectedId === confirmDelete.id) setSelectedId(remaining[0]?.id ?? null);
    setConfirmDelete(null);
    setMode("idle");
  };

  const ratingStars = (rating: number) => {
    const full = Math.floor(rating);
    return "★".repeat(full) + (rating - full >= 0.5 ? "½" : "") + "☆".repeat(5 - full - (rating - full >= 0.5 ? 1 : 0));
  };

  const field =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/20";
  const label = "mb-1 block text-xs font-medium text-muted-foreground";

  return (
    <div className="min-h-screen font-sans text-foreground">

      <div className="mx-auto">
        {/* page head */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="max-w-[35ch] text-[26px] font-semibold leading-tight tracking-tight text-balance">
              Manage property reviews
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {reviews.length} reviews across{" "}
              {new Set(reviews.map((r) => r.property_name)).size} properties
            </p>
          </div>
          <button
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-md bg-primary py-2 px-3 text-[13px] font-medium text-primary-foreground ring-1 ring-primary/40"
          >
            <span className="text-[15px] leading-none">+</span> Add review
          </button>
        </div>

        {/* split: list + editor */}
        <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
          {/* LIST */}
          <div className="rounded-sm bg-card ring-1 ring-black/5">
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5">
                <span className="text-foreground/30">⌕</span>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/60"
                  placeholder="Search property, reviewer, country…"
                />
              </div>
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="rounded-md border border-border bg-card px-3 py-1.5 text-[13px] font-medium text-muted-foreground"
              >
                <option value="all">All ratings</option>
                <option value="4plus">4.0 and up</option>
                <option value="3plus">3.0 and up</option>
                <option value="below3">Below 3.0</option>
              </select>
            </div>

            <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,2fr)_64px_88px_88px] items-center gap-3 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground md:grid">
              <span>Reviewer</span>
              <span>Property</span>
              <span>Rating</span>
              <span>Country</span>
              <span className="text-right">Date</span>
            </div>

            {filtered.length === 0 && (
              <div className="px-4 py-12 text-center text-sm text-muted-foreground">
                No reviews match your filters.
              </div>
            )}

            {filtered.map((r) => {
              const isSelected = r.id === selectedId;
              return (
                <button
                  key={r.id}
                  onClick={() => startEdit(r)}
                  className={`grid w-full grid-cols-2 items-center gap-3 border-t border-border px-4 py-3 text-left md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_64px_88px_88px] ${
                    isSelected
                      ? "border-l-2 border-primary bg-accent/60"
                      : "hover:bg-muted/40"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {r.avatar ? (
                      <Image
                        src={r.avatar}
                        alt={r.reviewer_name}
                        width={512}
                        height={512}
                        loading="lazy"
                        className="size-8 shrink-0 rounded-full object-cover outline-1 -outline-offset-1 outline-black/5"
                      />
                    ) : (
                      <div className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold">
                        {r.reviewer_name.slice(0, 1)}
                      </div>
                    )}
                    <span className="truncate text-sm font-medium">
                      {r.reviewer_name}
                    </span>
                  </div>
                  <span className="truncate text-sm text-foreground/70">
                    {r.property_name}
                  </span>
                  <span className="font-mono text-sm text-destructive">
                    {r.rating.toFixed(1)}
                  </span>
                  <span className="text-sm text-foreground/70">
                    {COUNTRY_FLAGS[r.country] ?? ""} {r.country}
                  </span>
                  <span className="text-right text-sm text-muted-foreground">
                    {fmtDate(r.created_at)}
                  </span>
                </button>
              );
            })}

            <div className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
              {filtered.length} of {reviews.length} reviews
            </div>
          </div>

          {/* EDITOR / DETAIL */}
          <aside className="flex flex-col rounded-sm bg-card ring-1 ring-black/5">
            {mode === "idle" ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center">
                <p className="text-base font-medium">No review selected</p>
                <p className="text-sm text-muted-foreground">
                  Select a review from the list to edit it, or add a new one.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-border px-5 py-3">
                  <span className="text-sm font-semibold">
                    {mode === "create" ? "New review" : "Edit review"}
                  </span>
                  <span className="rounded bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
                    {mode === "create" ? "Draft" : "Editing"}
                  </span>
                </div>

                <div className="space-y-4 px-5 py-5">
                  <div className="flex items-center gap-3">
                    {form.avatar ? (
                      <Image
                        src={form.avatar}
                        alt={form.reviewer_name || "Reviewer avatar"}
                        width={512}
                        height={512}
                        loading="lazy"
                        className="size-14 shrink-0 rounded-full object-cover outline-1 -outline-offset-1 outline-black/5"
                      />
                    ) : (
                      <div className="grid size-14 shrink-0 place-items-center rounded-full bg-muted text-[14px] font-semibold text-muted-foreground">
                        {form.reviewer_name.slice(0, 1) || "?"}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <input
                        className="w-full bg-transparent text-base font-medium outline-none"
                        placeholder="Reviewer name"
                        value={form.reviewer_name}
                        onChange={(e) =>
                          setForm({ ...form, reviewer_name: e.target.value })
                        }
                      />
                      <input
                        className="w-full bg-transparent text-sm text-muted-foreground outline-none"
                        placeholder="Country"
                        value={form.country}
                        onChange={(e) =>
                          setForm({ ...form, country: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className={label}>Avatar URL</label>
                    <input
                      className={field}
                      placeholder="https://…"
                      value={avatarUrlValue(form.avatar)}
                      onChange={(e) =>
                        setForm({ ...form, avatar: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className={label}>Property</label>
                    <input
                      className={field}
                      placeholder="Property name"
                      value={form.property_name}
                      onChange={(e) =>
                        setForm({ ...form, property_name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className={label}>Rating</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={5}
                        step={0.1}
                        value={form.rating}
                        onChange={(e) =>
                          setForm({ ...form, rating: Number(e.target.value) })
                        }
                        className="flex-1 accent-[var(--color-primary)]"
                      />
                      <span className="font-mono text-sm text-foreground/60">
                        {form.rating.toFixed(1)} / 5
                      </span>
                    </div>
                    <div className="mt-1 text-[16px] text-destructive">
                      {ratingStars(form.rating)}
                    </div>
                  </div>

                  <div>
                    <label className={label}>Comment</label>
                    <textarea
                      rows={4}
                      className={`${field} resize-none text-base leading-relaxed`}
                      placeholder="Write the review…"
                      value={form.comment}
                      onChange={(e) =>
                        setForm({ ...form, comment: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className={label}>Created</label>
                    <div className="rounded-md border border-border bg-background px-3 py-2 text-sm text-muted-foreground">
                      {mode === "create"
                        ? "Just now"
                        : selected
                          ? fmtDateTime(selected.created_at)
                          : "—"}
                    </div>
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-2 border-t border-border px-5 py-4">
                  <button
                    onClick={save}
                    disabled={!form.reviewer_name || !form.property_name}
                    className="rounded-md bg-foreground py-2 px-3 text-[13px] font-medium text-background disabled:opacity-40"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancel}
                    className="rounded-md border border-border px-3 py-2 text-[13px] font-medium text-muted-foreground"
                  >
                    Cancel
                  </button>
                  {mode === "edit" && selected && (
                    <button
                      onClick={() => setConfirmDelete(selected)}
                      className="ml-auto rounded-md px-3 py-2 text-[13px] font-medium text-destructive"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </>
            )}
          </aside>
        </div>

        {/* confirm delete */}
        {confirmDelete && (
          <div className="mt-5 flex items-center justify-between rounded-xl bg-card px-5 py-4 ring-1 ring-black/5">
            <div className="flex items-center gap-3">
              <div className="grid size-8 place-items-center rounded-md bg-destructive/10 font-semibold text-destructive">
                !
              </div>
              <div>
                <p className="text-[14px] font-medium">
                  Delete review by {confirmDelete.reviewer_name}?
                </p>
                <p className="text-[13px] text-muted-foreground">
                  This removes the record permanently. This action cant be undone.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="rounded-md border border-border px-3 py-2 text-[13px] font-medium text-muted-foreground"
              >
                Keep
              </button>
              <button
                onClick={doDelete}
                className="rounded-md bg-destructive py-2 px-3 text-[13px] font-medium text-destructive-foreground ring-1 ring-destructive/40"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
