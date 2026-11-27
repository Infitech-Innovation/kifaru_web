import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

test("manual payment operations use the specified routes and forward data", async () => {
  const calls = [];
  const result = { payment_status: "completed" };
  const api = Object.fromEntries(["get", "post", "patch"].map((method) => [method, async (...args) => {
    calls.push([method, ...args]);
    return { data: result };
  }]));
  const loadedModule = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL("./payment.endpoints.ts", import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(source, { module: loadedModule, exports: loadedModule.exports, require: () => ({ api }), encodeURIComponent });
  const { paymentApi } = loadedModule.exports;
  const signal = new AbortController().signal;
  const update = { payment_status: "refunded", notes: "Client cancelled" };
  const record = { booking: 42, payment_method: "mpesa", amount: "250.00" };
  assert.equal(await paymentApi.getById("a/b", signal), result);
  assert.equal(await paymentApi.update(3, update), result);
  assert.equal(await paymentApi.getForBooking(42, signal), result);
  assert.equal(await paymentApi.record(record), result);
  assert.equal(calls[0][2].signal, signal);
  assert.equal(calls[2][2].signal, signal);
  assert.deepEqual(calls.map(([method, url, value]) => [method, url, method === "get" ? undefined : value]), [
    ["get", "/payments/a%2Fb/", undefined],
    ["patch", "/payments/3/", update],
    ["get", "/payments/booking/42/", undefined],
    ["post", "/payments/record/", record],
  ]);
});
