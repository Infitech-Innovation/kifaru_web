import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import * as jsxRuntime from "react/jsx-runtime";

function loadModule(relativePath, mocks) {
  const loaded = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL(relativePath, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  vm.runInNewContext(source, {
    URL, URLSearchParams,
    module: loaded, exports: loaded.exports,
    require: (name) => {
      if (name === "./payment.endpoints") return {};
      assert.ok(Object.hasOwn(mocks, name), `Unexpected dependency: ${name}`);
      return mocks[name];
    },
  });
  return loaded.exports;
}

const existing = {
  id: 42, booking_reference: "KFR-42", property: 7, property_details: { name: "Test property" },
  full_name: "Guest Name", email: "guest@example.com", phone: "+254700000000",
  id_passport_number: "TEST123", accommodation_type: "master_bedroom", guest_type: "international",
  check_in: "2026-12-01", check_out: "2026-12-03", number_of_guests: 2,
  number_of_adults: 2, number_of_children: 0, dog_included: false,
  jacuzzi_reservation: true, special_requests: "Late arrival", status: "pending",
  payment: { id: 8, status: "completed" }, total_amount: "2700.00", promo_code: "USED_CODE",
};

test("status updates GET fresh details then PUT preserved writable fields with the selected status", async () => {
  for (const status of ["confirmed", "cancelled"]) {
    const calls = [];
    const updated = { ...existing, status };
    const { bookingApi } = loadModule("./booking.endpoints.ts", {
      "@/lib/axios": { api: {
        get: async (url) => { calls.push(["GET", url]); return { data: existing }; },
        put: async (url, payload) => { calls.push(["PUT", url, JSON.parse(JSON.stringify(payload))]); return { data: updated }; },
      } },
    });
    assert.equal(await bookingApi.updateStatus(42, status), updated);
    const excluded = new Set(["id", "booking_reference", "property_details", "payment", "total_amount", "promo_code"]);
    const writable = Object.fromEntries(Object.entries(existing).filter(([key]) => !excluded.has(key)));
    assert.deepEqual(calls, [
      ["GET", "/bookings/42/"],
      ["PUT", "/bookings/42/", { ...writable, status }],
    ]);
    assert.equal(existing.status, "pending");
  }
});

test("admin calendar bookings fetch every API page and preserve cancellation signals", async () => {
  const calls = [];
  const signal = new AbortController().signal;
  const { bookingApi } = loadModule("./booking.endpoints.ts", {
    "@/lib/axios": { api: { get: async (url, config) => {
      calls.push({ url, signal: config.signal, params: config.params?.toString() });
      return { data: calls.length === 1
        ? { results: [existing], next: "https://api.example.com/api/bookings/?page=2" }
        : { results: [{ ...existing, id: 43 }], next: null } };
    } } },
  });
  const bookings = await bookingApi.getAdminAll(signal);
  assert.equal(bookings.length, 2);
  assert.equal(bookings[1].id, 43);
  assert.deepEqual(calls, [
    { url: "/bookings/", signal, params: undefined },
    { url: "/bookings/", signal, params: "page=2" },
  ]);
});

test("failed or repeated API pages cannot produce a partial calendar", async () => {
  for (const repeat of [false, true]) {
    let count = 0;
    const { bookingApi } = loadModule("./booking.endpoints.ts", {
      "@/lib/axios": { api: { get: async () => {
        count++;
        if (!repeat && count === 2) throw new Error("Second page failed");
        return { data: { results: [existing], next: "/api/bookings/?page=2" } };
      } } },
    });
    await assert.rejects(bookingApi.getAdminAll(), repeat ? /repeated page/ : /Second page failed/);
    assert.equal(count, 2);
  }
});

function renderCalendar(query = {}) {
  const queryCalls = [];
  let refreshes = 0, stateIndex = 0;
  const date = new Date(2026, 11, 1);
  const states = [date, date, date, "all"];
  const { default: Calendar } = loadModule("../features/admin/calendar/calender.tsx", {
    "react/jsx-runtime": jsxRuntime,
    react: { useState: () => [states[stateIndex++], () => {}], useMemo: (fn) => fn(), useEffect() {}, useRef: () => ({ current: date }) },
    "@/components/ui/loading-skeleton": { LoadingSkeleton: "loading-skeleton" },
    "lucide-react": new Proxy({}, { get: () => "svg" }),
    "@/data/bookings": {
      STATUS_META: { pending: { label: "Pending" }, confirmed: { label: "Confirmed" }, completed: { label: "Completed" }, cancelled: { label: "Cancelled" } },
      get BOOKINGS() { throw new Error("Calendar must never read dummy bookings"); },
    },
    "@/hooks/useAdminBookings": { useAdminBookings: (options) => {
      queryCalls.push(options);
      return { data: [], isPending: false, isError: false, isFetching: false, refetch: () => { refreshes++; }, ...query };
    } },
  });
  const nodes = [], text = [];
  function visit(node) {
    if (typeof node === "string" || typeof node === "number") return text.push(String(node));
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(visit);
    nodes.push(node);
    visit(node.props?.children);
  }
  visit(Calendar());
  return { nodes, text: text.join(" "), queryCalls, get refreshes() { return refreshes; } };
}

test("calendar renders only live bookings, excludes cancellations, and enables refresh", () => {
  const live = { ...existing, property_name: "Live API property", property_location: "Nairobi" };
  const view = renderCalendar({ data: [live, { ...live, id: 44, property_name: "Cancelled property", status: "cancelled" }] });
  assert.ok(view.text.includes("Live API property"));
  assert.ok(view.text.includes("KFR-42"));
  assert.ok(!view.text.includes("Cancelled property"));
  assert.equal(view.queryCalls[0].refetchInterval, 30_000);
  view.nodes.find((node) => node.type === "button" && node.props.children === "Refresh bookings").props.onClick();
  assert.equal(view.refreshes, 1);
});

test("calendar distinguishes empty, loading, and API failure without dummy fallback", () => {
  const empty = renderCalendar();
  assert.ok(empty.text.includes("No occupied stays"));
  const loading = renderCalendar({ isPending: true });
  assert.ok(loading.nodes.some((node) => node.type === "loading-skeleton" && node.props.label === "Loading booking calendar"));
  assert.ok(!loading.text.includes("No occupied stays"));
  const failed = renderCalendar({ isError: true });
  assert.ok(failed.nodes.some((node) => node.props.role === "alert"));
  assert.ok(!failed.text.includes("No occupied stays"));
  failed.nodes.find((node) => node.type === "button").props.onClick();
  assert.equal(failed.refreshes, 1);
});

test("unsupported status is rejected before making a request", async () => {
  const { bookingApi } = loadModule("./booking.endpoints.ts", { "@/lib/axios": { api: {} } });
  await assert.rejects(bookingApi.updateStatus(42, "pending"), /Choose Approve stay or Cancelled/);
});

test("failed detail fetch or update propagates the error without retrying", async () => {
  for (const failedMethod of ["get", "put"]) {
    const calls = [];
    const failure = new Error("Request failed");
    const api = Object.fromEntries(["get", "put"].map((method) => [method, async () => {
      calls.push(method);
      if (method === failedMethod) throw failure;
      return { data: existing };
    }]));
    const { bookingApi } = loadModule("./booking.endpoints.ts", { "@/lib/axios": { api } });
    await assert.rejects(bookingApi.updateStatus(42, "cancelled"), (error) => error === failure);
    assert.deepEqual(calls, failedMethod === "get" ? ["get"] : ["get", "put"]);
  }
});

test("successful mutation refreshes the selected booking, list, availability, and reports", async () => {
  const invalidations = [], mutationCalls = [];
  let cached = [existing, { ...existing, id: 43 }];
  const queryClient = {
    setQueryData: (key, updater) => {
      assert.equal(JSON.stringify(key), JSON.stringify(["admin", "bookings"]));
      cached = updater(cached);
    },
    invalidateQueries: ({ queryKey }) => { invalidations.push(JSON.parse(JSON.stringify(queryKey))); },
  };
  const { useUpdateAdminBookingStatus } = loadModule("../hooks/useAdminBookings.ts", {
    "@tanstack/react-query": { useQueryClient: () => queryClient, useMutation: (options) => options },
    "@/services/booking.endpoints": { bookingApi: { updateStatus: async (...args) => { mutationCalls.push(args); return { ...existing, status: "confirmed" }; } } },
    "@/hooks/useProperty": { PROPERTY_BOOKING: ["property-bookings"] },
  });
  const mutation = useUpdateAdminBookingStatus();
  const variables = { id: 42, status: "confirmed" };
  mutation.onSuccess(await mutation.mutationFn(variables), variables);
  assert.deepEqual(mutationCalls, [[42, "confirmed"]]);
  assert.equal(mutation.retry, false);
  assert.equal(cached[0].status, "confirmed");
  assert.equal(cached[1].status, "pending");
  assert.deepEqual(invalidations, [["admin", "bookings"], ["admin", "booking", 42], [["property-bookings"]], ["reports"]]);
});

function renderDialog({ selected = null, pending = false, failure = null, status = "pending" } = {}) {
  const saves = [], notices = [], selections = [];
  let closes = 0;
  const { default: StatusDialog } = loadModule("../features/admin/bookings/booking-status-dialog.tsx", {
    "react/jsx-runtime": jsxRuntime,
    react: { useState: () => [selected, (value) => selections.push(value)], useRef: () => ({ current: false }) },
    "lucide-react": new Proxy({}, { get: () => "svg" }),
    axios: { isAxiosError: (error) => !!error?.isAxiosError },
    sonner: { toast: { success: (...args) => notices.push(args) } },
    "@/components/ui/button": { Button: "button" },
    "@/components/ui/dialog": Object.fromEntries(["Dialog", "DialogContent", "DialogDescription", "DialogHeader", "DialogTitle"].map((name) => [name, name])),
    "@/data/bookings": { STATUS_META: { pending: { label: "Pending" }, confirmed: { label: "Confirmed" }, completed: { label: "Completed" }, cancelled: { label: "Cancelled" } } },
    "@/hooks/useAdminBookings": { useUpdateAdminBookingStatus: () => ({
      isPending: pending, isError: !!failure, error: failure, reset() {},
      mutateAsync: async (value) => { saves.push(JSON.parse(JSON.stringify(value))); if (failure) throw failure; },
    }) },
    "./booking-status-dialog.css": {},
  });
  const tree = StatusDialog({ booking: { ...existing, status }, onClose: () => { closes++; } });
  const nodes = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(visit);
    nodes.push(node);
    visit(node.props?.children);
  }
  visit(tree);
  return { nodes, saves, notices, selections, get closes() { return closes; } };
}

test("modal offers only approval/cancellation and prevents empty or unchanged submissions", async () => {
  for (const settings of [{}, { selected: "confirmed", status: "confirmed" }]) {
    const view = renderDialog(settings);
    assert.deepEqual(view.nodes.filter((node) => node.type === "input").map((node) => node.props.value), ["confirmed", "cancelled"]);
    assert.equal(view.nodes.find((node) => node.props.type === "submit").props.disabled, true);
    await view.nodes.find((node) => node.type === "form").props.onSubmit({ preventDefault() {} });
    assert.deepEqual(view.saves, []);
  }
});

test("modal saves the selected outcome and stays open on success", async () => {
  for (const selected of ["confirmed", "cancelled"]) {
    const view = renderDialog({ selected });
    const submit = view.nodes.find((node) => node.type === "form").props.onSubmit;
    await Promise.all([submit({ preventDefault() {} }), submit({ preventDefault() {} })]);
    assert.deepEqual(view.saves, [{ id: 42, status: selected }]);
    assert.equal(view.closes, 0);
    assert.equal(view.notices.length, 1);
    assert.equal(view.notices[0][0], selected === "confirmed" ? "Stay approved" : "Booking cancelled");
  }
});

test("modal blocks closing while saving and keeps server errors visible for retry", async () => {
  const pending = renderDialog({ selected: "confirmed", pending: true });
  assert.equal(pending.nodes.find((node) => node.type === "fieldset").props.disabled, true);
  assert.equal(pending.nodes.find((node) => node.props.type === "submit").props.disabled, true);
  pending.nodes.find((node) => node.type === "Dialog").props.onOpenChange(false, { reason: "close-press", cancel() {} });
  assert.equal(pending.closes, 0);
  const failure = { isAxiosError: true, response: { data: { status: ["Status change is not allowed."] } } };
  const failed = renderDialog({ selected: "confirmed", failure });
  await failed.nodes.find((node) => node.type === "form").props.onSubmit({ preventDefault() {} });
  assert.equal(failed.closes, 0);
  assert.equal(failed.notices.length, 0);
  const alert = failed.nodes.find((node) => node.props.role === "alert");
  assert.equal(alert.props.children[1].props.children, "Status change is not allowed.");
});

test("modal closes only using X or Keep current status", () => {
  const view = renderDialog();
  const dialog = view.nodes.find((node) => node.type === "Dialog").props;
  assert.equal(dialog.disablePointerDismissal, true);
  for (const reason of ["outside-press", "escape-key", "focus-out", "imperative-action"]) {
    let cancelled = false;
    dialog.onOpenChange(false, { reason, cancel() { cancelled = true; } });
    assert.equal(cancelled, true);
    assert.equal(view.closes, 0);
  }
  dialog.onOpenChange(false, { reason: "close-press", cancel() { assert.fail("X should close the modal"); } });
  assert.equal(view.closes, 1);
  const keep = renderDialog();
  keep.nodes.find((node) => node.type === "button" && node.props.children === "Keep current status").props.onClick();
  assert.equal(keep.closes, 1);
});
