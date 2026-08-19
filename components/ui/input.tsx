"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-[var(--kifaru-primary)] shadow-sm outline-none transition placeholder:text-[var(--kifaru-body)]/55 focus:border-[var(--kifaru-accent)] focus:ring-2 focus:ring-[var(--kifaru-accent)]/25 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
