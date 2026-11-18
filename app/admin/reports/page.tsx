"use client";

import { useId, useState, type ReactNode } from "react";
import { SkeletonLine } from "@/components/ui/loading-skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Banknote,
  CalendarDays,
  CircleGauge,
  CreditCard,
  Download,
  House,
  RefreshCw,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { reportsApi } from "@/services/reports.endpoints";
import { cn } from "@/lib/utils";

type TrendMetric = "revenue" | "bookings";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});
const compactCurrencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  notation: "compact",
  maximumFractionDigits: 1,
});
const numberFormatter = new Intl.NumberFormat("en-KE");

const statusColors: Record<string, string> = {
  confirmed: "#3f4a3c",
  completed: "#83917e",
  pending: "#b89b5e",
  cancelled: "#ba7468",
  failed: "#ba7468",
};

function formatKES(value: string | number | null | undefined) {
  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : "—";
}

function formatCompactKES(value: number) {
  return Number.isFinite(value) ? compactCurrencyFormatter.format(value) : "—";
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-KE", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
}

function csvCell(value: string | number) {
  const text = String(value);
  const safeText = /^[=+\-@]/.test(text.trimStart()) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

function ErrorPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#e3dbce] bg-[#faf8f5] px-5 py-8 text-center"
    >
      <p className="text-sm font-semibold text-[#1c1c1c]">
        Report data unavailable
      </p>
      <p className="mt-1 max-w-md text-xs text-[#6b6b6b]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#e3dbce] bg-white px-3 py-2 text-xs font-semibold text-[#3f4a3c] transition hover:bg-[#eeeee9]"
      >
        <RefreshCw className="size-3.5" aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}

function LoadingPanel({ className }: { className?: string }) {
  return (
    <div
      aria-label="Loading report"
      className={cn(
        "animate-pulse rounded-xl bg-[#eeeee9]",
        className,
      )}
    />
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: ReactNode;
  detail: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <article className="rounded-md border border-[#e3dbce] bg-white p-5 shadow-[0_8px_24px_rgba(34,48,37,0.035)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#6b6b6b]">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#1c1c1c]">
            {value}
          </p>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tone)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 border-t border-[#e3dbce] pt-3 text-xs leading-5 text-[#6b6b6b]">
        {detail}
      </p>
    </article>
  );
}

export default function AdminReportsPage() {
  const [trendMetric, setTrendMetric] = useState<TrendMetric>("revenue");
  const gradientId = useId().replace(/:/g, "");

  const bookings = useQuery({
    queryKey: ["reports", "bookings"],
    queryFn: ({ signal }) => reportsApi.getBookingsReport(signal),
    staleTime: 60_000,
    retry: 1,
  });
  const properties = useQuery({
    queryKey: ["reports", "properties"],
    queryFn: ({ signal }) => reportsApi.getPropertiesReport(signal),
    staleTime: 60_000,
    retry: 1,
  });
  const payments = useQuery({
    queryKey: ["reports", "payments"],
    queryFn: ({ signal }) => reportsApi.getPaymentsReport(signal),
    staleTime: 60_000,
    retry: 1,
  });

  const isRefreshing =
    bookings.isFetching || properties.isFetching || payments.isFetching;
  const failedSources = [bookings, properties, payments].filter(
    (query) => query.isError,
  ).length;
  const occupancyRates =
    properties.data?.properties
      .map((property) => property.occupancy_rate_30days)
      .filter(Number.isFinite) ?? [];
  const averageOccupancy = occupancyRates.length
    ? occupancyRates.reduce((total, rate) => total + rate, 0) /
      occupancyRates.length
    : null;
  const dailyTrend = (bookings.data?.daily_trend ?? []).map((item) => ({
    date: formatDate(item.date),
    revenue: item.revenue,
    bookings: item.booking_count,
  }));
  const bookingStatuses = (bookings.data?.by_status ?? []).filter(
    (item) => item.count > 0,
  );
  const topProperties = [...(properties.data?.properties ?? [])]
    .sort(
      (a, b) => Number(b.confirmed_revenue) - Number(a.confirmed_revenue),
    )
    .slice(0, 5);
  const paymentMethods = [...(payments.data?.by_method ?? [])].sort(
    (a, b) => b.count - a.count,
  );

  const refreshReports = () => {
    void Promise.all([
      bookings.refetch(),
      properties.refetch(),
      payments.refetch(),
    ]);
  };

  const exportReport = () => {
    if (!bookings.data || !properties.data || !payments.data) return;

    const rows: (string | number)[][] = [
      ["Kifaru reports"],
      ["Generated at", new Date().toLocaleString("en-KE")],
      [],
      ["Booking summary"],
      ["Metric", "Value"],
      ["Total bookings", bookings.data.summary.total_bookings],
      ["Confirmed bookings", bookings.data.summary.confirmed_bookings],
      ["Booking revenue (KES)", bookings.data.summary.total_revenue],
      ["Average booking value (KES)", bookings.data.summary.avg_booking_value],
      [],
      ["Daily trend"],
      ["Date", "Bookings", "Revenue (KES)"],
      ...bookings.data.daily_trend.map((item) => [
        item.date,
        item.booking_count,
        item.revenue,
      ]),
      [],
      ["Property performance"],
      ["Property", "Location", "Bookings", "Occupancy (30 days)", "Revenue (KES)"],
      ...properties.data.properties.map((item) => [
        item.property_name,
        item.location,
        item.total_bookings,
        item.occupancy_rate_30days,
        item.confirmed_revenue,
      ]),
      [],
      ["Payment summary"],
      ["Metric", "Value"],
      ["Total payments", payments.data.summary.total_payments],
      ["Completed payments", payments.data.summary.completed_payments],
      ["Completed amount (KES)", payments.data.summary.completed_amount],
      ["Success rate (%)", payments.data.summary.success_rate],
      [],
      ["Payment methods"],
      ["Method", "Payments", "Amount (KES)"],
      ...payments.data.by_method.map((item) => [
        item.payment_method,
        item.count,
        item.total_amount,
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kifaru-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const metrics = [
    {
      label: "Booking revenue",
      value: bookings.data
        ? formatKES(bookings.data.summary.total_revenue)
        : bookings.isPending
          ? <SkeletonLine label="Loading report metric" />
          : formatKES(0),
      detail: bookings.data
        ? `${numberFormatter.format(bookings.data.summary.confirmed_bookings)} confirmed bookings`
        : "From the bookings report",
      icon: Banknote,
      tone: "bg-[#eeeee9] text-[#3f4a3c]",
    },
    {
      label: "Total bookings",
      value: bookings.data
        ? numberFormatter.format(bookings.data.summary.total_bookings)
        : bookings.isPending
          ? <SkeletonLine label="Loading report metric" />
          : numberFormatter.format(0),
      detail: bookings.data
        ? `${numberFormatter.format(bookings.data.summary.pending_bookings)} pending`
        : "Across all booking statuses",
      icon: CalendarDays,
      tone: "bg-[#eeeee9] text-[#3f4a3c]",
    },
    {
      label: "Average occupancy",
      value:
        averageOccupancy === null
          ? properties.isPending
            ? <SkeletonLine label="Loading report metric" />
            : "0.0%"
          : `${averageOccupancy.toFixed(1)}%`,
      detail: properties.data
        ? `30-day average across ${numberFormatter.format(properties.data.total_properties)} properties`
        : "Across active properties",
      icon: CircleGauge,
      tone: "bg-[#f1ece3] text-[#3f4a3c]",
    },
    {
      label: "Avg. booking value",
      value: bookings.data
        ? formatKES(bookings.data.summary.avg_booking_value)
        : bookings.isPending
          ? <SkeletonLine label="Loading report metric" />
          : formatKES(0),
      detail: bookings.data
        ? `${bookings.data.summary.avg_stay_duration} nights average stay`
        : "From the bookings report",
      icon: House,
      tone: "bg-[#eeeee9] text-[#6b6b6b]",
    },
  ];

  return (
    <section className="admin-page space-y-6 pb-10 text-[#1c1c1c]">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
            Insights <span className="mx-1.5 text-[#6b6b6b]">/</span> Reports
          </p>
          <h1 className="m-0 font-serif font-semibold tracking-[-0.035em] text-[#1c1c1c]">
            Reports &amp; analytics
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b6b6b]">
            Track booking performance, property occupancy, and payment health in
            one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refreshReports}
            disabled={isRefreshing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#e3dbce] bg-white px-3.5 text-sm font-semibold text-[#3f4a3c] transition hover:bg-[#faf8f5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={cn("size-4", isRefreshing && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={exportReport}
            disabled={!bookings.data || !properties.data || !payments.data}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#b89b5e] px-4 text-sm font-semibold text-[#1c1c1c] shadow-sm transition hover:bg-[#a88b52] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </header>

      {failedSources > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-[#e3dbce] bg-[#f1ece3] px-4 py-3 text-sm text-[#3f4a3c]"
        >
          <TrendingUp className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {failedSources === 1 ? "One report source" : `${failedSources} report sources`}{" "}
            could not be refreshed. Any affected panels will show their own
            status.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.9fr)]">
        <article className="min-w-0 rounded-md border border-[#e3dbce] bg-white p-5 shadow-[0_8px_24px_rgba(34,48,37,0.035)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#6b6b6b]">
                Bookings report
              </p>
              <h2 className="mt-1 font-semibold text-[#1c1c1c]">
                Daily performance
              </h2>
            </div>
            <div
              role="group"
              aria-label="Choose trend metric"
              className="inline-flex rounded-lg bg-[#eeeee9] p-1"
            >
              {(["revenue", "bookings"] as const).map((metric) => (
                <button
                  key={metric}
                  type="button"
                  aria-pressed={trendMetric === metric}
                  onClick={() => setTrendMetric(metric)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition",
                    trendMetric === metric
                      ? "bg-white text-[#3f4a3c] shadow-sm"
                      : "text-[#6b6b6b] hover:text-[#3f4a3c]",
                  )}
                >
                  {metric}
                </button>
              ))}
            </div>
          </div>

          {bookings.isPending && !bookings.data ? (
            <LoadingPanel className="mt-5 h-[280px]" />
          ) : bookings.isError && !bookings.data ? (
            <div className="mt-5">
              <ErrorPanel
                message={bookings.error.message}
                onRetry={() => void bookings.refetch()}
              />
            </div>
          ) : dailyTrend.length === 0 ? (
            <div className="mt-5 flex h-[280px] items-center justify-center rounded-xl bg-[#faf8f5] px-6 text-center text-sm text-[#6b6b6b]">
              No daily trend data is available yet.
            </div>
          ) : (
            <div
              className="mt-5 h-[280px] w-full"
              role="img"
              aria-label={`Daily ${trendMetric} trend from booking report`}
            >
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart
                  data={dailyTrend}
                  margin={{ top: 10, right: 12, bottom: 0, left: 4 }}
                >
                  <defs>
                    <linearGradient
                      id={gradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#3f4a3c" stopOpacity={0.2} />
                      <stop
                        offset="95%"
                        stopColor="#3f4a3c"
                        stopOpacity={0.015}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="#e3dbce"
                    strokeDasharray="3 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#6b6b6b", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    minTickGap={24}
                  />
                  <YAxis
                    domain={[0, "auto"]}
                    tickCount={5}
                    tickFormatter={(value: number) =>
                      trendMetric === "revenue"
                        ? formatCompactKES(value)
                        : numberFormatter.format(value)
                    }
                    tick={{ fill: "#6b6b6b", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                  />
                  <Tooltip
                    formatter={(value) => [
                      trendMetric === "revenue"
                        ? formatKES(Number(value))
                        : numberFormatter.format(Number(value)),
                      trendMetric === "revenue" ? "Revenue" : "Bookings",
                    ]}
                    labelStyle={{
                      color: "#1c1c1c",
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                    itemStyle={{ color: "#3f4a3c", fontSize: 12 }}
                    contentStyle={{
                      borderRadius: 10,
                      borderColor: "#e3dbce",
                      boxShadow: "0 8px 24px rgba(34,48,37,0.08)",
                    }}
                  />
                  <Area
                    name={trendMetric === "revenue" ? "Revenue" : "Bookings"}
                    type="monotone"
                    dataKey={trendMetric}
                    stroke="#3f4a3c"
                    strokeWidth={2.5}
                    fill={`url(#${gradientId})`}
                    activeDot={{
                      r: 4,
                      fill: "#3f4a3c",
                      stroke: "#fff",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <article className="min-w-0 rounded-md border border-[#e3dbce] bg-white p-5 shadow-[0_8px_24px_rgba(34,48,37,0.035)] sm:p-6">
          <div>
            <p className="text-xs font-medium text-[#6b6b6b]">
              Booking report
            </p>
            <h2 className="mt-1 font-semibold text-[#1c1c1c]">
              Booking status
            </h2>
          </div>
          {bookings.isPending && !bookings.data ? (
            <LoadingPanel className="mt-5 h-[250px]" />
          ) : bookings.isError && !bookings.data ? (
            <div className="mt-5">
              <ErrorPanel
                message={bookings.error.message}
                onRetry={() => void bookings.refetch()}
              />
            </div>
          ) : bookingStatuses.length === 0 ? (
            <div className="mt-5 flex h-[250px] items-center justify-center rounded-xl bg-[#faf8f5] px-6 text-center text-sm text-[#6b6b6b]">
              No booking status data is available yet.
            </div>
          ) : (
            <>
              <div
                className="mt-2 h-[190px]"
                role="img"
                aria-label="Distribution of bookings by status"
              >
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={bookingStatuses}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={56}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {bookingStatuses.map((status, index) => (
                        <Cell
                          key={`${status.status}-${index}`}
                          fill={
                            statusColors[status.status.toLowerCase()] ??
                            ["#3f4a3c", "#b89b5e", "#ba7468", "#83917e"][
                              index % 4
                            ]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [
                        numberFormatter.format(Number(value)),
                        "Bookings",
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-1 space-y-3">
                {bookingStatuses.map((status, index) => (
                  <li
                    key={`${status.status}-${index}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2 text-[#6b6b6b]">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            statusColors[status.status.toLowerCase()] ??
                            ["#3f4a3c", "#b89b5e", "#ba7468", "#83917e"][
                              index % 4
                            ],
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate capitalize">{status.status}</span>
                    </span>
                    <span className="font-semibold text-[#1c1c1c]">
                      {numberFormatter.format(status.count)}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.9fr)]">
        <article className="min-w-0 overflow-hidden rounded-md border border-[#e3dbce] bg-white shadow-[0_8px_24px_rgba(34,48,37,0.035)]">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e3dbce] px-5 py-4 sm:px-6">
            <div>
              <p className="text-xs font-medium text-[#6b6b6b]">
                Property report
              </p>
              <h2 className="mt-1 font-semibold text-[#1c1c1c]">
                Property performance
              </h2>
            </div>
            {properties.data && (
              <span className="text-xs text-[#6b6b6b]">
                {numberFormatter.format(properties.data.total_properties)}{" "}
                properties
              </span>
            )}
          </div>
          {properties.isPending && !properties.data ? (
            <div className="space-y-3 p-5 sm:p-6">
              <LoadingPanel className="h-10" />
              <LoadingPanel className="h-10" />
              <LoadingPanel className="h-10" />
            </div>
          ) : properties.isError && !properties.data ? (
            <div className="p-5 sm:p-6">
              <ErrorPanel
                message={properties.error.message}
                onRetry={() => void properties.refetch()}
              />
            </div>
          ) : topProperties.length === 0 ? (
            <div className="p-5 sm:p-6">
              <p className="rounded-xl bg-[#faf8f5] px-5 py-10 text-center text-sm text-[#6b6b6b]">
                No property performance data is available yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-[#faf8f5] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6b6b6b]">
                  <tr>
                    <th className="px-5 py-3 sm:px-6">Property</th>
                    <th className="px-4 py-3">Bookings</th>
                    <th className="px-4 py-3">Occupancy</th>
                    <th className="px-5 py-3 text-right sm:px-6">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff0eb]">
                  {topProperties.map((property) => {
                    const occupancy = Number(property.occupancy_rate_30days);
                    const occupancyWidth = Number.isFinite(occupancy)
                      ? Math.min(100, Math.max(0, occupancy))
                      : 0;

                    return (
                      <tr
                        key={property.property_id}
                        className="transition hover:bg-[#faf8f5]"
                      >
                        <td className="max-w-[240px] px-5 py-4 sm:px-6">
                          <p className="truncate font-semibold text-[#1c1c1c]">
                            {property.property_name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#6b6b6b]">
                            {property.location}
                          </p>
                        </td>
                        <td className="px-4 py-4 font-medium text-[#6b6b6b]">
                          {numberFormatter.format(property.total_bookings)}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#eeeee9]">
                              <div
                                className="h-full rounded-full bg-[#3f4a3c]"
                                style={{ width: `${occupancyWidth}%` }}
                              />
                            </div>
                            <span className="whitespace-nowrap text-xs font-medium text-[#6b6b6b]">
                              {Number.isFinite(occupancy)
                                ? `${occupancy.toFixed(0)}%`
                                : "—"}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-[#1c1c1c] sm:px-6">
                          {formatKES(property.confirmed_revenue)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="min-w-0 rounded-md border border-[#e3dbce] bg-white p-5 shadow-[0_8px_24px_rgba(34,48,37,0.035)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#6b6b6b]">
                Payments report
              </p>
              <h2 className="mt-1 font-semibold text-[#1c1c1c]">
                Payment methods
              </h2>
            </div>
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#eeeee9] text-[#3f4a3c]">
              <CreditCard className="size-4" aria-hidden="true" />
            </span>
          </div>
          {payments.isPending && !payments.data ? (
            <div className="mt-5 space-y-4">
              <LoadingPanel className="h-12" />
              <LoadingPanel className="h-12" />
            </div>
          ) : payments.isError && !payments.data ? (
            <div className="mt-5">
              <ErrorPanel
                message={payments.error.message}
                onRetry={() => void payments.refetch()}
              />
            </div>
          ) : paymentMethods.length === 0 ? (
            <p className="mt-5 rounded-xl bg-[#faf8f5] px-4 py-8 text-center text-sm text-[#6b6b6b]">
              No payment method data is available yet.
            </p>
          ) : (
            <>
              <ul className="mt-5 space-y-5">
                {paymentMethods.map((method) => {
                  const totalPayments =
                    payments.data?.summary.total_payments ?? 0;
                  const share =
                    totalPayments > 0
                      ? Math.min(100, (method.count / totalPayments) * 100)
                      : 0;

                  return (
                    <li key={method.payment_method}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold capitalize text-[#6b6b6b]">
                          {method.payment_method.replace(/[_-]/g, " ")}
                        </span>
                        <span className="text-xs text-[#6b6b6b]">
                          {numberFormatter.format(method.count)} payments
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eeeee9]">
                        <div
                          className="h-full rounded-full bg-[#3f4a3c]"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-[#6b6b6b]">
                        {formatKES(method.total_amount)}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex items-center justify-between rounded-xl bg-[#eeeee9] px-4 py-3">
                <span className="text-xs font-medium text-[#6b6b6b]">
                  Payment success rate
                </span>
                <span className="text-sm font-semibold text-[#3f4a3c]">
                  {payments.data?.summary.success_rate.toFixed(1) ?? "—"}%
                </span>
              </div>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
