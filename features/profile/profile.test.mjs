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
    FormData, URL, URLSearchParams,
    module: loaded, exports: loaded.exports,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : requireDependency(name),
  });
  return loaded.exports;
}

const helpers = loadModule("./profile-data.ts");
const user = { id: 17, first_name: "Live", last_name: "Admin", email: "admin@example.com", role: "admin", date_joined: "2026-01-01" };
function profileForm(overrides = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries({ first_name: " Live ", last_name: "Admin", email: "admin@example.com", phone_number: "", whatsapp_number: "", preferred_language: "English", country_of_residence: "Kenya", preferences: "breakfast: true\nroom: Garden", ...overrides })) form.set(name, value);
  return form;
}

test("profile edits whitelist writable fields and preserve unchanged preference types", () => {
  const result = helpers.buildProfileUpdate(profileForm({ role: "admin", is_verified: "true" }), { breakfast: true });
  assert.equal(result.get("first_name"), "Live");
  assert.equal(result.get("role"), null);
  assert.equal(result.get("is_verified"), null);
  assert.deepEqual(JSON.parse(result.get("special_preferences")), { breakfast: true, room: "Garden" });
});

test("profile edits reject invalid names, email, and malformed preferences", () => {
  for (const override of [{ first_name: " " }, { email: "bad" }, { preferences: "Missing separator" }]) {
    assert.throws(() => helpers.buildProfileUpdate(profileForm(override)));
  }
});

test("booking summary uses API rows, finds the latest booking, and supports no bookings", () => {
  const rows = [
    { id: 1, status: "completed", created_at: "2026-01-01" },
    { id: 2, status: "confirmed", created_at: "2026-03-01" },
    { id: 3, status: "cancelled", created_at: "2026-02-01" },
  ];
  const summary = helpers.summarizeProfileBookings(rows);
  assert.equal(summary.total, 3);
  assert.equal(summary.upcoming, 1);
  assert.equal(summary.completed, 1);
  assert.equal(summary.latest.id, 2);
  assert.equal(rows[0].id, 1);
  assert.equal(helpers.summarizeProfileBookings([]).latest, undefined);
});

test("profile read, edit, and password reset use the existing live endpoints", async () => {
  const calls = [];
  const { getProfile, updateProfile, forgetPassword } = loadModule("../../services/auth.endpoint.ts", {
    "@/lib/axios": { api: Object.fromEntries(["get", "patch", "post"].map((method) => [method, async (...args) => { calls.push([method, ...args]); return { data: method === "post" ? { message: "Email sent" } : user }; }])) },
  });
  assert.equal(await getProfile(), user);
  const payload = profileForm();
  assert.equal(await updateProfile(payload), user);
  await forgetPassword({ email: user.email });
  assert.equal(calls[0][1], "/user/me/");
  assert.equal(calls[1][1], "/user/me/");
  assert.equal(calls[1][2], payload);
  assert.equal(calls[1][3].headers["Content-Type"], "multipart/form-data");
  assert.deepEqual(calls[2], ["post", "/user/password-reset/", { email: user.email }]);
});

test("guest bookings load all pages from my-bookings with cancellation support", async () => {
  const calls = [];
  const signal = new AbortController().signal;
  const { bookingApi } = loadModule("../../services/booking.endpoints.ts", {
    "@/lib/axios": { api: { get: async (url, config) => {
      calls.push({ url, signal: config.signal, params: config.params?.toString() });
      return { data: { results: [{ id: calls.length }], next: calls.length === 1 ? "/api/bookings/my-bookings/?page=2" : null } };
    } } },
  });
  assert.equal((await bookingApi.myBookings(signal)).length, 2);
  assert.deepEqual(calls, [
    { url: "/bookings/my-bookings/", signal, params: undefined },
    { url: "/bookings/my-bookings/", signal, params: "page=2" },
  ]);
});

test("profile updates refresh the query cache and signed-in user", () => {
  const cached = [], stored = [];
  const { useUpdateProfile } = loadModule("../../hooks/useAuth.ts", {
    "@tanstack/react-query": { useMutation: (options) => options, useQueryClient: () => ({ setQueryData: (key, value) => cached.push([Array.from(key), value]) }) },
    "@/services/auth.endpoint": {},
    "@/store/useAuthStore": { useAuthStore: { getState: () => ({ setUser: (value) => stored.push(value) }) } },
  });
  useUpdateProfile().onSuccess(user);
  assert.deepEqual(cached, [[["user-profile"], user]]);
  assert.deepEqual(stored, [user]);
});

function renderProfile(profileQuery, bookings = [], context = "admin") {
  const bookingCalls = [], text = [];
  const { default: Profile } = loadModule("./viewprofile.tsx", {
    "react/jsx-runtime": jsxRuntime,
    react: { useState: (value) => [value, () => {}], useRef: () => ({ current: false }), useEffect() {} },
    "lucide-react": new Proxy({}, { get: () => "svg" }),
    "@/hooks/useAuth": { useGetProfile: () => profileQuery, useUpdateProfile: () => ({}), useForgetPassword: () => ({}) },
    "@/hooks/useProfileBookings": { useProfileBookings: (...args) => { bookingCalls.push(args); return { data: bookings }; } },
    "@/store/useAuthStore": { useAuthStore: (select) => select({ setUser() {} }) },
    "@/data/bookings": { STATUS_META: { confirmed: { label: "Confirmed" } }, get BOOKINGS() { throw new Error("Dummy bookings accessed"); } },
    "./profile-data": helpers,
    "./profile.css": {},
  });
  function visit(node) {
    if (typeof node === "string" || typeof node === "number") return text.push(String(node));
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(visit);
    if (typeof node.type === "function") return visit(node.type(node.props));
    visit(node.props?.children);
  }
  visit(Profile({ context }));
  return { text: text.join(" "), bookingCalls };
}

test("admin profile uses real account data and omits guest booking statistics", () => {
  const view = renderProfile({ data: user });
  assert.ok(view.text.includes("Live Admin"));
  assert.ok(view.text.includes("admin@example.com"));
  assert.ok(!view.text.includes("Latest booking"));
  assert.deepEqual(view.bookingCalls, [[17, false]]);
});

test("guest profile and loading/error states never substitute dummy data", () => {
  const empty = renderProfile({ data: { ...user, role: "guest" } }, [], "guest");
  assert.ok(empty.text.includes("No bookings yet."));
  const live = renderProfile({ data: user }, [{ property_name: "Live API stay", status: "confirmed", created_at: "2026-11-01", check_in: "2026-12-01", check_out: "2026-12-02" }], "guest");
  assert.ok(live.text.includes("Live API stay"));
  assert.ok(renderProfile({ isPending: true }).text.includes("Loading your profile"));
  assert.ok(renderProfile({ isError: true }).text.includes("Unable to load your live profile"));
});
