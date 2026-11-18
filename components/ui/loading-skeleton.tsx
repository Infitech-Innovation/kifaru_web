type SkeletonProps = { label: string; variant?: "page" | "form" | "list" | "chart"; className?: string };

export function LoadingSkeleton({ label, variant = "page", className = "" }: SkeletonProps) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className={`space-y-4 ${variant === "page" || variant === "form" ? "mx-auto w-full max-w-[1040px] px-4 py-8" : ""} ${className}`}>
      {variant !== "list" && <div className="h-8 w-2/5 animate-pulse rounded bg-zinc-200 motion-reduce:animate-none" />}
      {variant === "chart" ? <div className="h-64 animate-pulse rounded-lg bg-zinc-100 motion-reduce:animate-none" /> : (
        <div className={variant === "page" ? "grid gap-4 md:grid-cols-3" : "space-y-4"}>
          {Array.from({ length: variant === "form" ? 4 : 3 }, (_, index) => (
            <div key={index} className={`animate-pulse rounded-lg border border-zinc-100 bg-zinc-100 motion-reduce:animate-none ${variant === "form" ? "h-14" : variant === "list" ? "h-24" : "h-40"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

export function SkeletonLine({ label, className = "" }: { label: string; className?: string }) {
  return <span role="status" aria-label={label} className={`inline-block h-5 w-24 animate-pulse rounded bg-zinc-200 align-middle motion-reduce:animate-none ${className}`} />;
}
