"use client";

import Image from "next/image";
import { FormEvent, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  MessageSquareText,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";

import { propertyDetails, propertyReviews } from "@/data/property-details";
import type { PropertyReview } from "@/types/review";

type ReviewStatus = "published" | "pending" | "hidden";
type RatingFilter = "all" | "5" | "4";

type AdminReview = PropertyReview & {
  status: ReviewStatus;
  featured: boolean;
  response: string;
};

type ReviewForm = {
  reviewer_name: string;
  property: number;
  country: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  featured: boolean;
  response: string;
};

const statusOptions: ReviewStatus[] = ["published", "pending", "hidden"];

const statusStyles: Record<ReviewStatus, string> = {
  published: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-[var(--kifaru-chip)] bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]",
  hidden: "border-rose-200 bg-rose-50 text-rose-700",
};

const emptyForm: ReviewForm = {
  reviewer_name: "",
  property: propertyDetails[0]?.id ?? 1,
  country: "",
  rating: 5,
  comment: "",
  status: "published",
  featured: false,
  response: "",
};

const seededReviews: AdminReview[] = propertyReviews.slice(0, 18).map((review, index) => ({
  ...review,
  property_name: getPropertyName(review.property),
  status: index % 5 === 0 ? "pending" : index % 7 === 0 ? "hidden" : "published",
  featured: index % 4 === 0,
  response:
    index % 3 === 0
      ? "Thank you for staying with us. We are glad the team made the experience feel easy and personal."
      : "",
}));

function getPropertyName(propertyId: number) {
  return propertyDetails.find((property) => property.id === propertyId)?.name ?? "Kifaru property";
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>(seededReviews);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "all">("all");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [selectedId, setSelectedId] = useState<number | null>(seededReviews[0]?.id ?? null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<AdminReview | null>(null);
  const [deleteReview, setDeleteReview] = useState<AdminReview | null>(null);
  const [form, setForm] = useState<ReviewForm>(emptyForm);

  const stats = useMemo(() => {
    const average =
      reviews.length === 0
        ? 0
        : reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;

    return {
      total: reviews.length,
      average: average.toFixed(1),
      published: reviews.filter((review) => review.status === "published").length,
      pending: reviews.filter((review) => review.status === "pending").length,
      featured: reviews.filter((review) => review.featured).length,
    };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return reviews
      .filter((review) => {
        const searchable = [
          review.reviewer_name,
          review.property_name,
          review.country,
          review.comment,
          review.response,
        ]
          .join(" ")
          .toLowerCase();
        const matchesSearch = !normalizedQuery || searchable.includes(normalizedQuery);
        const matchesStatus = statusFilter === "all" || review.status === statusFilter;
        const matchesRating =
          ratingFilter === "all" ||
          (ratingFilter === "5" ? review.rating === 5 : review.rating >= 4);

        return matchesSearch && matchesStatus && matchesRating;
      })
      .sort((a, b) => {
        const priority: Record<ReviewStatus, number> = { pending: 0, published: 1, hidden: 2 };
        const statusDelta = priority[a.status] - priority[b.status];
        if (statusDelta !== 0) return statusDelta;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [query, ratingFilter, reviews, statusFilter]);

  const selectedReview =
    reviews.find((review) => review.id === selectedId) ?? filteredReviews[0] ?? reviews[0] ?? null;

  const openCreate = () => {
    setEditingReview(null);
    setForm(emptyForm);
    setDrawerOpen(true);
  };

  const openEdit = (review: AdminReview) => {
    setEditingReview(review);
    setForm({
      reviewer_name: review.reviewer_name,
      property: review.property,
      country: review.country,
      rating: review.rating,
      comment: review.comment,
      status: review.status,
      featured: review.featured,
      response: review.response,
    });
    setDrawerOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (editingReview) {
      setReviews((current) =>
        current.map((review) =>
          review.id === editingReview.id
            ? { ...review, ...form, property_name: getPropertyName(form.property) }
            : review,
        ),
      );
      setSelectedId(editingReview.id);
    } else {
      const nextReview: AdminReview = {
        id: Date.now(),
        property: form.property,
        property_name: getPropertyName(form.property),
        reviewer_name: form.reviewer_name,
        rating: form.rating,
        comment: form.comment,
        avatar: "/images/testimonial-float.webp",
        country: form.country,
        created_at: new Date().toISOString(),
        status: form.status,
        featured: form.featured,
        response: form.response,
      };
      setReviews((current) => [nextReview, ...current]);
      setSelectedId(nextReview.id);
    }

    setDrawerOpen(false);
    setEditingReview(null);
    setForm(emptyForm);
  };

  const toggleFeatured = (reviewId: number) => {
    setReviews((current) =>
      current.map((review) =>
        review.id === reviewId ? { ...review, featured: !review.featured } : review,
      ),
    );
  };

  const updateStatus = (reviewId: number, status: ReviewStatus) => {
    setReviews((current) =>
      current.map((review) => (review.id === reviewId ? { ...review, status } : review)),
    );
  };

  const confirmDelete = () => {
    if (!deleteReview) return;
    setReviews((current) => current.filter((review) => review.id !== deleteReview.id));
    if (selectedId === deleteReview.id) setSelectedId(null);
    setDeleteReview(null);
  };

  return (
    <section className="space-y-7">
      <header className="overflow-hidden rounded-lg border border-black/10 bg-[#1d1b18] text-white shadow-sm">
        <div className="grid lg:grid-cols-[1fr_390px]">
          <div className="px-5 py-6 sm:px-7 lg:px-8">
            <div className="mb-5 flex flex-wrap items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[var(--kifaru-accent)]">
              <span>Admin</span>
              <span className="h-px w-8 bg-[var(--kifaru-accent)]/50" />
              <span>Reputation Studio</span>
            </div>
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <h1 className="font-serif text-4xl font-medium tracking-normal text-white sm:text-5xl">
                  Reviews
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/68">
                  Moderate guest stories, spotlight memorable stays, and keep every public response polished from one calm workspace.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStatusFilter("pending")}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Pending
                </button>
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[var(--kifaru-accent)] px-3 text-sm font-semibold text-white transition hover:bg-[var(--kifaru-accent)]/90"
                >
                  <Plus className="h-4 w-4" />
                  Add Review
                </button>
              </div>
            </div>
          </div>
          <div className="relative hidden min-h-64 border-l border-white/10 lg:block">
            <Image src="/images/testimonial-float.webp" alt="" fill sizes="390px" className="object-cover opacity-75" priority />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#1d1b18]/25" />
            <div className="absolute bottom-4 left-4 right-4 rounded-md border border-white/10 bg-black/30 p-4 backdrop-blur-md">
              <div className="flex items-center gap-1 text-[var(--kifaru-accent)]">
                <Star className="h-4 w-4 fill-current" />
                <span className="text-sm font-semibold">{stats.average}</span>
              </div>
              <p className="mt-2 text-sm leading-5 text-white/75">
                {stats.featured} featured guest stories currently shaping public trust.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-3 border-y border-black/10 py-4 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Total Reviews" value={stats.total} icon={MessageSquareText} />
        <Metric label="Average Rating" value={stats.average} icon={Star} />
        <Metric label="Published" value={stats.published} icon={CheckCircle2} />
        <Metric label="Needs Review" value={stats.pending} icon={ShieldCheck} />
        <Metric label="Featured" value={stats.featured} icon={Sparkles} />
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-xl">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kifaru-body)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guest, property, country, comment, response"
            className="h-11 w-full rounded-lg border border-black/10 bg-white/80 pl-10 pr-11 text-sm text-[var(--kifaru-primary)] shadow-sm outline-none transition placeholder:text-[var(--kifaru-body)] focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-2 focus:ring-[var(--kifaru-accent)]/25"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
              aria-label="Clear review search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedFilter
            label="Status"
            items={[
              { label: "All", value: "all" },
              { label: "Published", value: "published" },
              { label: "Pending", value: "pending" },
              { label: "Hidden", value: "hidden" },
            ]}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value as ReviewStatus | "all")}
          />
          <SegmentedFilter
            label="Rating"
            items={[
              { label: "All", value: "all" },
              { label: "5 star", value: "5" },
              { label: "4+ star", value: "4" },
            ]}
            value={ratingFilter}
            onChange={(value) => setRatingFilter(value as RatingFilter)}
          />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_410px]">
        <div className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--kifaru-primary)]">Review Queue</h2>
              <p className="mt-0.5 text-xs text-[var(--kifaru-body)]">
                {filteredReviews.length} of {reviews.length} reviews shown
              </p>
            </div>
            {query || statusFilter !== "all" || ratingFilter !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                  setRatingFilter("all");
                }}
                className="text-sm font-semibold text-[var(--kifaru-nature)] hover:text-[var(--kifaru-primary)]"
              >
                Clear filters
              </button>
            ) : null}
          </div>

          {filteredReviews.length ? (
            <div className="divide-y divide-black/5">
              {filteredReviews.map((review) => (
                <ReviewRow
                  key={review.id}
                  review={review}
                  selected={selectedReview?.id === review.id}
                  onSelect={() => setSelectedId(review.id)}
                  onEdit={() => openEdit(review)}
                  onDelete={() => setDeleteReview(review)}
                  onFeature={() => toggleFeatured(review.id)}
                  onToggleVisibility={() =>
                    updateStatus(review.id, review.status === "hidden" ? "published" : "hidden")
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyReviews />
          )}
        </div>

        <ReviewInspector
          review={selectedReview}
          onEdit={selectedReview ? () => openEdit(selectedReview) : undefined}
          onDelete={selectedReview ? () => setDeleteReview(selectedReview) : undefined}
          onFeature={selectedReview ? () => toggleFeatured(selectedReview.id) : undefined}
          onPublish={selectedReview ? () => updateStatus(selectedReview.id, "published") : undefined}
          onHide={selectedReview ? () => updateStatus(selectedReview.id, "hidden") : undefined}
        />
      </div>

      {drawerOpen ? (
        <ReviewDrawer
          form={form}
          editingReview={editingReview}
          onClose={() => setDrawerOpen(false)}
          onSubmit={handleSubmit}
          onFormChange={setForm}
        />
      ) : null}

      {deleteReview ? (
        <DeleteDialog review={deleteReview} onCancel={() => setDeleteReview(null)} onConfirm={confirmDelete} />
      ) : null}
    </section>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-1 sm:border-r sm:border-black/10 sm:pr-5 sm:last:border-r-0">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--kifaru-body)]">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-normal text-[var(--kifaru-primary)]">{value}</p>
      </div>
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--kifaru-chip)]/55 text-[var(--kifaru-primary)]">
        <Icon className="h-5 w-5" />
      </span>
    </div>
  );
}

function SegmentedFilter({
  items,
  label,
  onChange,
  value,
}: {
  items: { label: string; value: string }[];
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg border border-black/10 bg-white/70 p-1 shadow-sm">
      <span className="px-2 text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">
        {label}
      </span>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onChange(item.value)}
          className={`h-8 rounded-md px-3 text-sm font-semibold transition ${
            value === item.value
              ? "bg-[var(--kifaru-primary)] text-white shadow-sm"
              : "text-[var(--kifaru-body)] hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function ReviewRow({
  onDelete,
  onEdit,
  onFeature,
  onSelect,
  onToggleVisibility,
  review,
  selected,
}: {
  onDelete: () => void;
  onEdit: () => void;
  onFeature: () => void;
  onSelect: () => void;
  onToggleVisibility: () => void;
  review: AdminReview;
  selected: boolean;
}) {
  return (
    <article
      className={`grid gap-4 px-4 py-4 transition lg:grid-cols-[minmax(0,1.3fr)_190px_92px_150px] lg:items-center ${
        selected ? "bg-[var(--kifaru-chip)]/28" : "hover:bg-[var(--kifaru-surface)]/70"
      }`}
    >
      <button type="button" onClick={onSelect} className="min-w-0 text-left">
        <div className="flex items-center gap-3">
          <Avatar review={review} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-bold text-[var(--kifaru-primary)]">
                {review.reviewer_name}
              </h3>
              {review.featured ? <FeaturedBadge /> : null}
            </div>
            <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--kifaru-body)]">
              {review.comment}
            </p>
          </div>
        </div>
      </button>

      <button type="button" onClick={onSelect} className="text-left">
        <span className="block text-sm font-semibold text-[var(--kifaru-primary)]">
          {review.property_name}
        </span>
        <span className="mt-1 block text-xs text-[var(--kifaru-body)]">
          {review.country} | {formatDate(review.created_at)}
        </span>
      </button>

      <RatingStars rating={review.rating} />
      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={review.status} />
        <div className="flex gap-1">
          <IconButton label="Edit review" icon={Edit3} onClick={onEdit} />
          <IconButton label={review.featured ? "Remove featured" : "Feature review"} icon={Star} active={review.featured} onClick={onFeature} />
          <IconButton label={review.status === "hidden" ? "Publish review" : "Hide review"} icon={review.status === "hidden" ? Eye : EyeOff} onClick={onToggleVisibility} />
          <IconButton label="Delete review" icon={Trash2} danger onClick={onDelete} />
        </div>
      </div>
    </article>
  );
}

function ReviewInspector({
  onDelete,
  onEdit,
  onFeature,
  onHide,
  onPublish,
  review,
}: {
  onDelete?: () => void;
  onEdit?: () => void;
  onFeature?: () => void;
  onHide?: () => void;
  onPublish?: () => void;
  review: AdminReview | null;
}) {
  if (!review) {
    return (
      <aside className="rounded-lg border border-black/10 bg-white p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[var(--kifaru-surface)]">
          <MessageSquareText className="h-6 w-6 text-[var(--kifaru-body)]" />
        </div>
        <h2 className="font-bold text-[var(--kifaru-primary)]">No review selected</h2>
        <p className="mt-2 text-sm text-[var(--kifaru-body)]">
          Select a review from the queue to inspect its details.
        </p>
      </aside>
    );
  }

  return (
    <aside className="sticky top-8 h-fit overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
      <div className="relative h-32 bg-[#1d1b18]">
        <Image src={review.avatar} alt="" fill sizes="410px" className="object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1d1b18] to-transparent" />
      </div>
      <div className="-mt-8 space-y-5 p-5">
        <div className="relative flex items-end justify-between gap-3">
          <div className="flex items-end gap-3">
            <Avatar review={review} large />
            <div className="pb-1">
              <h2 className="text-lg font-bold text-[var(--kifaru-primary)]">{review.reviewer_name}</h2>
              <p className="text-sm text-[var(--kifaru-body)]">{review.country}</p>
            </div>
          </div>
          <StatusBadge status={review.status} />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">Property</p>
            <p className="mt-1 text-sm font-semibold text-[var(--kifaru-primary)]">{review.property_name}</p>
          </div>
          <RatingStars rating={review.rating} />
        </div>

        <blockquote className="border-l-2 border-[var(--kifaru-accent)] pl-4 text-sm leading-6 text-[var(--kifaru-primary)]">
          &ldquo;{review.comment}&rdquo;
        </blockquote>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">Public response</p>
          {review.response ? (
            <p className="mt-2 rounded-lg border border-black/10 p-3 text-sm leading-6 text-[var(--kifaru-body)]">
              {review.response}
            </p>
          ) : (
            <div className="mt-2 rounded-lg border border-dashed border-black/15 p-3 text-sm text-[var(--kifaru-body)]">
              No response yet.
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onEdit} className={secondaryButtonClass}>
            <Edit3 className="h-4 w-4" />
            Edit
          </button>
          <button type="button" onClick={onFeature} className={secondaryButtonClass}>
            <Star className={`h-4 w-4 ${review.featured ? "fill-current text-[var(--kifaru-accent)]" : ""}`} />
            {review.featured ? "Featured" : "Feature"}
          </button>
          <button type="button" onClick={review.status === "hidden" ? onPublish : onHide} className={secondaryButtonClass}>
            {review.status === "hidden" ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {review.status === "hidden" ? "Publish" : "Hide"}
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>
    </aside>
  );
}

function EmptyReviews() {
  return (
    <div className="px-5 py-16 text-center">
      <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[var(--kifaru-surface)]">
        <MessageSquareText className="h-6 w-6 text-[var(--kifaru-body)]" />
      </div>
      <h2 className="text-base font-semibold text-[var(--kifaru-primary)]">No reviews found</h2>
      <p className="mt-1 text-sm text-[var(--kifaru-body)]">
        Try another search or clear the active filters.
      </p>
    </div>
  );
}

function Avatar({ large, review }: { large?: boolean; review: AdminReview }) {
  return (
    <div className={`${large ? "h-16 w-16 ring-4 ring-white" : "h-11 w-11"} relative shrink-0 overflow-hidden rounded-lg bg-[var(--kifaru-surface)]`}>
      <Image src={review.avatar} alt={review.reviewer_name} fill className="object-cover" sizes="64px" />
    </div>
  );
}

function FeaturedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--kifaru-chip)] px-2 py-0.5 text-xs font-semibold text-[var(--kifaru-primary)]">
      <Sparkles className="h-3 w-3" />
      Featured
    </span>
  );
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="shrink-0">
      <div className="flex items-center gap-0.5 text-[var(--kifaru-accent)]">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} className={`h-4 w-4 ${index < rating ? "fill-current" : "text-black/15"}`} />
        ))}
      </div>
      <span className="mt-1 block text-xs font-semibold text-[var(--kifaru-primary)]">{rating.toFixed(1)}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[status]}`}>
      {status}
    </span>
  );
}

function IconButton({
  active,
  danger,
  icon: Icon,
  label,
  onClick,
}: {
  active?: boolean;
  danger?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-md border transition ${
        danger
          ? "border-rose-200 text-rose-700 hover:bg-rose-50"
          : active
            ? "border-[var(--kifaru-chip)] bg-[var(--kifaru-chip)] text-[var(--kifaru-primary)]"
            : "border-black/10 text-[var(--kifaru-body)] hover:bg-[var(--kifaru-surface)] hover:text-[var(--kifaru-primary)]"
      }`}
      aria-label={label}
      title={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function ReviewDrawer({
  editingReview,
  form,
  onClose,
  onFormChange,
  onSubmit,
}: {
  editingReview: AdminReview | null;
  form: ReviewForm;
  onClose: () => void;
  onFormChange: (form: ReviewForm) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-sm">
      <button type="button" className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close review form" />
      <aside className="relative h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">
              {editingReview ? "Edit review" : "Create review"}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--kifaru-primary)]">
              {editingReview ? editingReview.reviewer_name : "New guest review"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-black/10 p-2 text-[var(--kifaru-body)] transition hover:bg-[var(--kifaru-surface)]"
            aria-label="Close review drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Guest name">
              <input
                required
                value={form.reviewer_name}
                onChange={(event) => onFormChange({ ...form, reviewer_name: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Country">
              <input
                required
                value={form.country}
                onChange={(event) => onFormChange({ ...form, country: event.target.value })}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Property">
            <select
              value={form.property}
              onChange={(event) => onFormChange({ ...form, property: Number(event.target.value) })}
              className={inputClass}
            >
              {propertyDetails.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Rating">
              <select
                value={form.rating}
                onChange={(event) => onFormChange({ ...form, rating: Number(event.target.value) })}
                className={inputClass}
              >
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating}.0 stars
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status">
              <select
                value={form.status}
                onChange={(event) => onFormChange({ ...form, status: event.target.value as ReviewStatus })}
                className={inputClass}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Review comment">
            <textarea
              required
              rows={5}
              value={form.comment}
              onChange={(event) => onFormChange({ ...form, comment: event.target.value })}
              className={inputClass}
            />
          </Field>

          <Field label="Public response">
            <textarea
              rows={4}
              value={form.response}
              onChange={(event) => onFormChange({ ...form, response: event.target.value })}
              className={inputClass}
            />
          </Field>

          <label className="flex items-center justify-between gap-4 rounded-lg border border-black/10 bg-[var(--kifaru-surface)] p-4">
            <span>
              <span className="block text-sm font-semibold text-[var(--kifaru-primary)]">Feature review</span>
              <span className="mt-1 block text-xs text-[var(--kifaru-body)]">
                Highlight this review in admin and guest-facing surfaces.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => onFormChange({ ...form, featured: event.target.checked })}
              className="h-5 w-5 rounded border-black/20 text-[var(--kifaru-nature)] focus:ring-[var(--kifaru-accent)]"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className={secondaryButtonClass}>
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--kifaru-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--kifaru-nature)]"
            >
              {editingReview ? "Save changes" : "Create review"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-black/10 bg-[var(--kifaru-surface)] px-3 py-2.5 text-sm text-[var(--kifaru-primary)] outline-none transition focus:border-[var(--kifaru-accent)] focus:bg-white focus:ring-2 focus:ring-[var(--kifaru-accent)]/25";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-semibold text-[var(--kifaru-primary)] transition hover:bg-[var(--kifaru-surface)]";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--kifaru-body)]">
        {label}
      </span>
      {children}
    </label>
  );
}

function DeleteDialog({
  review,
  onCancel,
  onConfirm,
}: {
  review: AdminReview;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-black/10 bg-white p-5 shadow-2xl">
        <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-rose-50 text-rose-700">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-bold text-[var(--kifaru-primary)]">Delete review?</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--kifaru-body)]">
          This will remove {review.reviewer_name}&apos;s review from the admin list. This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className={secondaryButtonClass}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[var(--kifaru-danger)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--kifaru-danger)]/90"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
