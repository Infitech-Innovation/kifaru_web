import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import * as jsxRuntime from "react/jsx-runtime";

const requireDependency = createRequire(import.meta.url);
function loadModule(relativePath, mocks = {}) {
  const loaded = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL(relativePath, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(source, {
    URL, URLSearchParams, module: loaded, exports: loaded.exports,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : requireDependency(name),
  });
  return loaded.exports;
}
const { toDisplayBooking } = loadModule("./booking-display.ts");
const ownBooking = {
  id: 11, property_name: "My API stay", booking_reference: "API-11", status: "confirmed",
  accommodation_type: "master_bedroom", payment_status: "completed",
};

test("personal bookings use the current user's ID without changing endpoints by role", () => {
  for (const role of ["guest", "admin", "staff"]) {
    const calls = [];
    const { usePersonalBookings: readPersonalBookings } = loadModule("../../hooks/usePersonalBookings.ts", {
      "@/hooks/useAuth": { useGetProfile: () => ({ data: { id: 17, role } }) },
      "@/hooks/useProfileBookings": { useProfileBookings: (...args) => { calls.push(args); return { data: [ownBooking] }; } },
    });
    assert.deepEqual(calls, []);
    assert.equal(readPersonalBookings().data[0], ownBooking);
    assert.deepEqual(calls, [[17, true]]);
  }
});

test("profile booking queries are isolated by user ID and call only myBookings", async () => {
  const calls = [];
  const { useProfileBookings } = loadModule("../../hooks/useProfileBookings.ts", {
    "@tanstack/react-query": { useQuery: (options) => options },
    "@/services/booking.endpoints": { bookingApi: { myBookings: async (signal) => { calls.push(signal); return [ownBooking]; } } },
  });
  const first = useProfileBookings(17);
  const second = useProfileBookings(18);
  assert.notEqual(JSON.stringify(first.queryKey), JSON.stringify(second.queryKey));
  assert.equal(useProfileBookings(undefined).enabled, false);
  const signal = new AbortController().signal;
  assert.equal((await first.queryFn({ signal }))[0], ownBooking);
  assert.deepEqual(calls, [signal]);
});

function renderPage({ query = { data: [ownBooking] }, tab = "all", selectedId = null, detailId } = {}) {
  let stateIndex = 0;
  const texts = [], nodes = [];
  const metadata = {
    TABS: ["all", "pending", "confirmed", "completed", "cancelled"].map((key) => ({ key, label: key })),
    get BOOKINGS() { throw new Error("Dummy bookings must not be used"); },
  };
  const mocks = {
    "react/jsx-runtime": jsxRuntime,
    react: { useState: () => [[tab, selectedId][stateIndex++], () => {}], useMemo: (fn) => fn() },
    "@/components/layout/profilenavbar": { default: "ProfileNavbar", __esModule: true },
    "@/data/bookings": metadata,
    "@/features/profile/viewbooking": { BookingCard: "BookingCard" },
    "@/features/profile/viewbookingdetails": { default: "ViewBookingDetails", __esModule: true },
    "@/features/profile/booking-display": { toDisplayBooking },
    "@/hooks/usePersonalBookings": { usePersonalBookings: () => query },
    "@/features/profile/profile.css": {},
    "next/navigation": { useParams: () => ({ id: String(detailId) }), useRouter: () => ({ push() {} }) },
  };
  const { default: Page } = loadModule(detailId === undefined ? "../../app/profile/booking/page.tsx" : "../../app/profile/booking/[id]/page.tsx", mocks);
  function visit(node) {
    if (typeof node === "string" || typeof node === "number") return texts.push(String(node));
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(visit);
    nodes.push(node);
    visit(node.props?.children);
  }
  visit(Page());
  return { nodes, text: texts.join(" ") };
}

test("booking list renders API bookings and filters by status", () => {
  const cards = renderPage().nodes.filter((node) => node.type === "BookingCard");
  assert.equal(cards.length, 1);
  assert.equal(cards[0].props.booking.property_name, "My API stay");
  assert.equal(cards[0].props.booking.accommodation_type, "suite");
  assert.equal(renderPage({ tab: "pending" }).nodes.filter((node) => node.type === "BookingCard").length, 0);
  assert.ok(renderPage({ tab: "pending" }).text.includes("No bookings in this category"));
});

test("booking list distinguishes loading, error, and empty results without dummy fallback", () => {
  assert.ok(renderPage({ query: { isPending: true } }).text.includes("Loading your bookings"));
  const failed = renderPage({ query: { isError: true, isPending: true, data: [ownBooking] } });
  assert.ok(failed.text.includes("Unable to load your bookings"));
  assert.equal(failed.nodes.filter((node) => node.type === "BookingCard").length, 0);
  assert.ok(renderPage({ query: { data: [] } }).text.includes("You haven't made any bookings yet"));
});

test("list selection and direct details only resolve bookings returned by my-bookings", () => {
  assert.equal(renderPage({ selectedId: 11 }).nodes.find((node) => node.type === "ViewBookingDetails").props.booking.id, 11);
  assert.equal(renderPage({ detailId: 11 }).nodes.find((node) => node.type === "ViewBookingDetails").props.booking.id, 11);
  const missing = renderPage({ detailId: 999 });
  assert.ok(missing.text.includes("Booking not found in your personal bookings"));
  assert.equal(missing.nodes.some((node) => node.type === "ViewBookingDetails"), false);
});

test("my-bookings accepts a plain list response and does not request an admin collection", async () => {
  const calls = [];
  const { bookingApi } = loadModule("../../services/booking.endpoints.ts", {
    "@/lib/axios": { api: { get: async (url) => { calls.push(url); return { data: [ownBooking] }; } } },
  });
  assert.equal((await bookingApi.myBookings())[0], ownBooking);
  assert.deepEqual(calls, ["/bookings/my-bookings/"]);
});
