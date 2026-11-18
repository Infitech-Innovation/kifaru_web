"use client";

import { LoadingSkeleton } from "@/components/ui/loading-skeleton";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useMemo } from "react";
import { useAdminBookings } from "@/hooks/useAdminBookings";

const colors = ["#66836a", "#c5a366", "#7797a0", "#aa8c70", "#8d82a6", "#c87f70", "#92a278", "#929a9e"];

export default function BookingDistribution() {
  const { data, isPending, isError, refetch } = useAdminBookings();
  const properties = useMemo(() => {
    const countsByName = new Map<string, { name: string; count: number }>();

    for (const booking of data ?? []) {
      const name = booking.property_name?.trim();
      if (!name) continue;

      const key = name.toLocaleLowerCase();
      const property = countsByName.get(key);
      if (property) {
        property.count += 1;
      } else {
        countsByName.set(key, { name, count: 1 });
      }
    }

    return [...countsByName.entries()]
      .sort(([keyA, propertyA], [keyB, propertyB]) => (
        propertyB.count - propertyA.count || keyA.localeCompare(keyB)
      ))
      .map(([id, property], index) => ({
        id,
        name: property.name,
        value: property.count,
        color: colors[index % colors.length],
      }));
  }, [data]);
  const total = properties.reduce((sum, property) => sum + property.value, 0);

  return (
    <article className="flex min-w-0 flex-col rounded-lg border border-[#e9e7df] bg-white p-4 shadow-[0_1px_2px_rgba(34,48,37,0.03)] sm:p-5 xl:col-span-5 2xl:col-span-4">
      <header>
        <h3 className="text-[16px] font-semibold leading-5 tracking-[-0.025em] text-[#29382f] sm:text-[17px]">
          Booking distribution
        </h3>
        <p className="mt-1 text-[11px] leading-4 text-[#879087]">Bookings by property</p>
      </header>

      {isPending ? (
        <LoadingSkeleton label="Loading booking distribution" variant="chart" className="mt-4 flex-1" />
      ) : isError ? (
        <div role="alert" className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-3 text-center">
          <p className="text-xs text-[#8f493d]">We couldn’t load booking counts.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg border border-[#e4e6df] px-3 py-1.5 text-xs font-medium text-[#52634f] transition hover:bg-[#f6f7f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#52725d]"
          >
            Try again
          </button>
        </div>
      ) : properties.length === 0 ? (
        <p role="status" className="grid min-h-[280px] flex-1 place-items-center text-center text-xs text-[#879087]">
          No property bookings yet.
        </p>
      ) : (
        <>
          <div
            className="relative mx-auto mt-3 h-[205px] w-full max-w-[250px]"
            role="img"
            aria-label={`${total.toLocaleString()} bookings across ${properties.length} properties. Counts are listed below.`}
          >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={properties}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="57%"
                  outerRadius="90%"
                  startAngle={90}
                  endAngle={-270}
                  stroke="#fff"
                  strokeWidth={3}
                  isAnimationActive={false}
                >
                  {properties.map((property) => (
                    <Cell key={property.id} fill={property.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    `${Number(value).toLocaleString()} booking${Number(value) === 1 ? "" : "s"}`,
                    "Bookings",
                  ]}
                  contentStyle={{
                    borderRadius: 10,
                    borderColor: "#e7e9e2",
                    boxShadow: "0 8px 24px rgba(34,48,37,0.08)",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
              <span className="text-[26px] font-semibold leading-none tracking-[-0.045em] tabular-nums text-[#29382f]">
                {total.toLocaleString()}
              </span>
              <span className="mt-1.5 text-[10px] font-medium text-[#879087]">Total bookings</span>
            </div>
          </div>
          <ul className="mt-auto max-h-40 space-y-2 overflow-y-auto border-t border-[#eff0eb] pt-3 [scrollbar-width:thin]">
            {properties.map((property) => (
              <li key={property.id} className="flex items-center justify-between gap-3 text-[11px]">
                <span className="flex min-w-0 items-center gap-2 text-[#727d73]">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: property.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{property.name}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-[#39483d]">
                  {property.value.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
