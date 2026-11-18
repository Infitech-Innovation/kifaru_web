"use client";

import { useId, type ReactNode } from "react";
import { SkeletonLine } from "@/components/ui/loading-skeleton";
import {
  Banknote,
  CalendarDays,
  CircleGauge,
  Clock3,
  House,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import BookingDistribution from "@/components/admin/booking-distribution";
import { useDashboardOverviewData } from "@/hooks/useDashboardOverviewData";
import { cn } from "@/lib/utils";

const KES_TO_EUR_RATE = 0.006864; // ExchangeRate-API quote on 2026-11-11.
const euroFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

type Metric = {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  isError: boolean;
  retry?: () => void;
  icon: LucideIcon;
  tone: "green" | "blue" | "amber" | "violet" | "orange" | "teal";
};

const metricTones: Record<Metric["tone"], string> = {
  green: "bg-[#edf3ed] text-[#45674d]",
  blue: "bg-[#edf2f7] text-[#526e8b]",
  amber: "bg-[#f7f1e5] text-[#8b7140]",
  violet: "bg-[#f1eef7] text-[#746493]",
  orange: "bg-[#f8eee8] text-[#9b664a]",
  teal: "bg-[#eaf3f1] text-[#4c7971]",
};

function compactEuro(value: number) {
  if (value >= 1_000) return `€${Math.round(value / 1_000)}K`;
  return euroFormatter.format(value);
}

function formatEuroFromKes(value: string | number) {
  const amount = Number(value);
  return Number.isFinite(amount) ? euroFormatter.format(amount * KES_TO_EUR_RATE) : "Unavailable";
}

function formatTrendDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" });
}

export default function DashboardOverview() {
  const gradientId = useId().replace(/:/g, "");
  const { dashboard, bookings, properties, payments, guests } = useDashboardOverviewData();
  const occupancyRates = properties.data?.properties
    .map((property) => property.occupancy_rate_30days)
    .filter(Number.isFinite) ?? [];
  const averageOccupancy = occupancyRates.length
    ? occupancyRates.reduce((total, rate) => total + rate, 0) / occupancyRates.length
    : null;
  const revenueTrend = (bookings.data?.daily_trend ?? []).slice(-7).map((item) => ({
    date: formatTrendDate(item.date),
    amount: Math.round(item.revenue * KES_TO_EUR_RATE),
  }));
  const metrics: Metric[] = [
    {
      label: "Total revenue",
      value: dashboard.isPending ? <SkeletonLine label="Loading metric" /> : dashboard.isError ? "Unavailable" : formatEuroFromKes(dashboard.data.all_time.revenue),
      detail: "All-time revenue",
      isError: dashboard.isError,
      retry: () => void dashboard.refetch(),
      icon: Banknote,
      tone: "green",
    },
    {
      label: "Total bookings",
      value: dashboard.isPending ? <SkeletonLine label="Loading metric" /> : dashboard.isError ? "Unavailable" : dashboard.data.all_time.bookings.toLocaleString(),
      detail: "All-time bookings",
      isError: dashboard.isError,
      retry: () => void dashboard.refetch(),
      icon: CalendarDays,
      tone: "blue",
    },
    {
      label: "Properties",
      value: dashboard.isPending ? <SkeletonLine label="Loading metric" /> : dashboard.isError ? "Unavailable" : dashboard.data.all_time.properties.toLocaleString(),
      detail: "Listed properties",
      isError: dashboard.isError,
      retry: () => void dashboard.refetch(),
      icon: House,
      tone: "amber",
    },
    {
      label: "Registered guests",
      value: guests.isPending ? <SkeletonLine label="Loading metric" /> : guests.isError ? "Unavailable" : guests.data.toLocaleString(),
      detail: guests.isError ? "Guest accounts unavailable" : "Guest accounts",
      isError: guests.isError,
      retry: () => void guests.refetch(),
      icon: Users,
      tone: "violet",
    },
    {
      label: "Pending payments",
      value: payments.isPending ? <SkeletonLine label="Loading metric" /> : payments.isError ? "Unavailable" : formatEuroFromKes(payments.data.summary.pending_amount),
      detail: payments.isError ? "Payment report unavailable" : payments.isPending ? <SkeletonLine label="Loading payment report" className="h-3 w-28" /> : `${payments.data.summary.pending_payments.toLocaleString()} payments awaiting`,
      isError: payments.isError,
      retry: () => void payments.refetch(),
      icon: Clock3,
      tone: "orange",
    },
    {
      label: "Occupancy rate",
      value: properties.isPending
        ? <SkeletonLine label="Loading metric" />
        : properties.isError
          ? "Unavailable"
          : averageOccupancy === null
            ? "No data"
            : `${averageOccupancy.toFixed(1)}%`,
      detail: "Average over the last 30 days",
      isError: properties.isError,
      retry: () => void properties.refetch(),
      icon: CircleGauge,
      tone: "teal",
    },
  ];

  return (
    <section
      aria-label="Dashboard overview"
      className="admin-page mx-auto w-full max-w-[1600px] space-y-6 text-[#26352c] sm:space-y-7"
    >
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="mb-1.5 sm-text uppercase text-[#79847a]">
            Admin <span className="mx-1.5 text-[#b8bdb5]">/</span> Overview
          </p>
          <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.04em] text-[#26352c] sm:text-[30px]">
            Dashboard
          </h1>
          <p className="mt-1.5 text-[13px] leading-5 text-[#758077]">
            A snapshot of your property operations.
          </p>
        </div>
      </header>

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:gap-4 2xl:grid-cols-6">
        {metrics.map(({ label, value, detail, isError, retry, icon: Icon, tone }) => (
          <article
            key={label}
            className="min-w-0 rounded-lg border border-[#e9e7df] bg-white p-3.5 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[11px] font-medium leading-4 text-[#788178] sm:text-xs">
                {label}
              </span>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", metricTones[tone])}>
                <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 truncate text-[21px] font-semibold leading-none tracking-[-0.045em] tabular-nums text-[#29382f] sm:text-[23px]">
              {value}
            </p>
            <div className="mt-2.5 flex min-h-4 items-center gap-1.5">
              {isError && retry ? (
                <>
                  <span role="alert" className="truncate text-[10px] text-[#9b5548]">{detail}</span>
                  <button
                    type="button"
                    onClick={retry}
                    className="shrink-0 text-[10px] font-semibold text-[#52634f] underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
                  >
                    Retry
                  </button>
                </>
              ) : (
                <span className="truncate text-[10px] font-medium text-[#8a8f87]">{detail}</span>
              )}
            </div>
          </article>
        ))}
      </section>

      <section aria-label="Performance and bookings" className="grid items-stretch gap-4 xl:grid-cols-12 xl:gap-5">
        <article className="flex min-w-0 flex-col rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5 xl:col-span-7 2xl:col-span-8">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[16px] font-semibold leading-5 tracking-[-0.025em] text-[#29382f] sm:text-[17px]">
                Revenue trend
              </h3>
              <p className="mt-1 text-[11px] leading-4 text-[#879087]">
                Daily revenue from the bookings report
              </p>
            </div>
            {revenueTrend.length > 0 && (
              <span className="rounded-lg bg-[#f5f6f2] px-2.5 py-1.5 text-[10px] font-medium text-[#778176]">
                Latest {revenueTrend.length} days
              </span>
            )}
          </header>
          {bookings.isError && !bookings.data ? (
            <div role="alert" className="mt-4 flex h-[250px] flex-col items-center justify-center gap-3 text-center text-sm text-[#8f493d] sm:h-[285px]">
              <p>Unable to load the revenue trend.</p>
              <button type="button" onClick={() => void bookings.refetch()} className="font-semibold underline">Retry</button>
            </div>
          ) : !bookings.isPending && revenueTrend.length === 0 ? (
            <div className="mt-4 grid h-[250px] place-items-center text-sm text-[#879087] sm:h-[285px]">No revenue data available.</div>
          ) : bookings.isPending ? (
            <div
              role="img"
              aria-label="Revenue chart placeholder"
              className="relative mt-4 h-[250px] overflow-hidden sm:h-[285px]"
            >
              <div className="absolute inset-y-3 left-12 right-2 flex flex-col justify-between" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="h-px w-full bg-[#eff1eb]" />
                ))}
              </div>
              <div
                className="absolute inset-y-4 left-0 flex flex-col justify-between py-1"
                aria-hidden="true"
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <div key={index} className="h-2 w-8 rounded-sm bg-[#eff1eb]" />
                ))}
              </div>
              <svg
                viewBox="0 0 600 190"
                preserveAspectRatio="none"
                className="absolute bottom-5 left-12 h-[72%] w-[calc(100%-3.5rem)] animate-pulse motion-reduce:animate-none"
                aria-hidden="true"
              >
                <path
                  d="M0 155 C55 142 68 112 118 125 S188 140 238 96 S310 111 358 83 S429 101 475 54 S552 72 600 25 L600 190 L0 190 Z"
                  fill="#edf2ec"
                />
                <path
                  d="M0 155 C55 142 68 112 118 125 S188 140 238 96 S310 111 358 83 S429 101 475 54 S552 72 600 25"
                  fill="none"
                  stroke="#dce6dc"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
              <div
                className="absolute bottom-0 left-12 right-2 flex justify-between"
                aria-hidden="true"
              >
                {Array.from({ length: 7 }, (_, index) => (
                  <div key={index} className="h-2 w-6 rounded-sm bg-[#eff1eb]" />
                ))}
              </div>
            </div>
          ) : (
            <div
              className="mt-4 h-[250px] w-full sm:h-[285px]"
              role="img"
              aria-label={`Revenue in euros for the latest ${revenueTrend.length} days.`}
            >
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={revenueTrend} margin={{ top: 10, right: 8, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#64856a" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#64856a" stopOpacity={0.015} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eff1eb" strokeDasharray="3 5" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#858d83", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    domain={[0, "auto"]}
                    tickCount={5}
                    tickFormatter={(value: number) => compactEuro(value)}
                    tick={{ fill: "#858d83", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={48}
                  />
                  <Tooltip
                    formatter={(value) => [euroFormatter.format(Number(value)), "Revenue"]}
                    labelStyle={{ color: "#35443a", fontSize: 12, fontWeight: 600 }}
                    itemStyle={{ color: "#52785a", fontSize: 12 }}
                    contentStyle={{
                      borderRadius: 10,
                      borderColor: "#e7e9e2",
                      boxShadow: "0 8px 24px rgba(34,48,37,0.08)",
                    }}
                  />
                  <Area
                    name="Revenue"
                    type="monotone"
                    dataKey="amount"
                    stroke="#5e7d63"
                    strokeWidth={2.5}
                    fill={`url(#${gradientId})`}
                    activeDot={{ r: 4, fill: "#5e7d63", stroke: "#fff", strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
        <BookingDistribution />
      </section>
    </section>
  );
}
