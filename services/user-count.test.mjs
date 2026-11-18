import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function loadService(get) {
  const loaded = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL("./auth.endpoint.ts", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  vm.runInNewContext(source, { module: loaded, exports: loaded.exports, URL, URLSearchParams, require: (name) => {
    assert.equal(name, "@/lib/axios");
    return { api: { get } };
  } });
  return loaded.exports;
}

test("counts every non-admin user across pages instead of trusting an unfiltered total", async () => {
  const pages = [
    { count: 4, next: "https://example.test/user/admin/users/?page=2", results: [{ role: "admin" }, { role: "guest" }] },
    { count: 4, next: null, results: [{ role: "staff" }, { role: "admin" }] },
  ];
  const calls = [];
  const signal = new AbortController().signal;
  const { getNonAdminUserCount } = loadService(async (url, options) => { calls.push({ url, ...options }); return { data: pages[calls.length - 1] }; });
  assert.equal(await getNonAdminUserCount(signal), 2);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].params.toString(), "page=2");
  assert.ok(calls.every((call) => call.signal === signal && call.url === "/user/admin/users/"));
});

test("rejects failed or repeated pages instead of reporting a partial total", async () => {
  const { getNonAdminUserCount } = loadService(async () => ({ data: { results: [], next: "?page=2" } }));
  await assert.rejects(getNonAdminUserCount(), /repeated page/);
  const failure = new Error("Users unavailable");
  const failed = loadService(async () => { throw failure; });
  await assert.rejects(failed.getNonAdminUserCount(), failure);
});
