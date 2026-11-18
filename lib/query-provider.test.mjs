import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function setup(pathname) {
  const events = [];
  let options;
  class Cache { constructor(config) { this.config = config; } }
  class QueryClient { constructor(config) { options = config; } }
  const toast = { success: (message) => events.push(["success", message]), error: (message, details) => events.push(["error", message, details.description]), dismiss() {} };
  const mocks = {
    "react/jsx-runtime": { jsx: () => null, jsxs: () => null },
    "@tanstack/react-query": { QueryClient, QueryCache: Cache, MutationCache: Cache, QueryClientProvider: () => null },
    axios: { isCancel: (error) => error.cancelled === true },
    "next/dynamic": { __esModule: true, default: () => null },
    react: { useState: (init) => [init()] },
    sonner: { toast, Toaster: () => null },
    "@/lib/api-error": { getApiErrorMessage: (error) => error.message },
  };
  const loaded = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL("./query-provider.tsx", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  vm.runInNewContext(source, { module: loaded, exports: loaded.exports, require: (name) => { assert.ok(name in mocks, name); return mocks[name]; }, window: { location: { pathname } } });
  loaded.exports.default({ children: null });
  return { events, mutations: options.mutationCache.config, queries: options.queryCache.config };
}

test("admin action success is notified once and public actions stay unchanged", () => {
  const admin = setup("/admin/gallery");
  admin.mutations.onSuccess(null, null, null, { meta: { adminSuccessMessage: "Gallery image added" } });
  assert.deepEqual(admin.events, [["success", "Gallery image added"]]);
  const publicPage = setup("/profile/profile");
  publicPage.mutations.onSuccess(null, null, null, { meta: { adminSuccessMessage: "Profile updated" } });
  assert.deepEqual(publicPage.events, []);
});

test("failed queries and actions display the server error, while cancellations stay silent", () => {
  const { events, mutations, queries } = setup("/admin");
  queries.onError({ message: "Database unavailable" }, { queryHash: "properties" });
  mutations.onError({ message: "Invalid price" }, null, null, { mutationId: 1 });
  mutations.onError({ cancelled: true }, null, null, { mutationId: 2 });
  assert.deepEqual(events, [["error", "Unable to load data", "Database unavailable"], ["error", "Unable to complete request", "Invalid price"]]);
});
