import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const loaded = { exports: {} };
const source = ts.transpileModule(fs.readFileSync(new URL("./api-error.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
vm.runInNewContext(source, { module: loaded, exports: loaded.exports, Error, require: () => ({ isAxiosError: (error) => error?.isAxiosError === true }) });
const { getApiErrorMessage } = loaded.exports;
const responseError = (data) => ({ isAxiosError: true, response: { data } });

test("displays API detail, suggestions, and nested field errors", () => {
  assert.equal(getApiErrorMessage(responseError({ detail: "Booking failed.", suggestion: "Try another date." })), "Booking failed. Try another date.");
  assert.equal(getApiErrorMessage(responseError({ errors: { email: ["Invalid address"], check_in: ["Date unavailable"] } })), "email: Invalid address check in: Date unavailable");
});

test("reports network failures and supplies a fallback for empty responses", () => {
  assert.match(getApiErrorMessage({ isAxiosError: true }), /Unable to reach the server/);
  assert.equal(getApiErrorMessage(responseError({ code: "invalid" }), "Please retry."), "Please retry.");
});
