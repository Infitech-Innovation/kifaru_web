import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const requireDependency = createRequire(import.meta.url);
function loadModule(relativePath, mocks = {}) {
  const loaded = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(new URL(relativePath, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 },
  }).outputText;
  vm.runInNewContext(source, {
    module: loaded, exports: loaded.exports,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : requireDependency(name),
  });
  return loaded.exports;
}

const payload = { name: "Test Contact", role: "Property manager", email: "contact@example.com", phone: "+254700000000", whatsapp: "" };
const { contactSchema } = loadModule("../../../schemas/property.ts");

test("contact validation trims details, accepts optional WhatsApp, and rejects missing details or invalid email", () => {
  const parsed = contactSchema.parse({ ...payload, name: " Test Contact ", email: " contact@example.com " });
  assert.equal(JSON.stringify(parsed), JSON.stringify(payload));
  assert.equal(contactSchema.safeParse({ ...payload, whatsapp: undefined }).success, true);
  for (const override of [{ name: " " }, { role: "" }, { email: "invalid" }, { phone: "" }]) {
    assert.equal(contactSchema.safeParse({ ...payload, ...override }).success, false);
  }
});

test("contact creation posts all five fields to the property's contacts endpoint", async () => {
  const calls = [];
  const created = { id: 21, ...payload };
  const { propertyApi } = loadModule("../../../services/property.endpoints.ts", {
    "@/lib/axios": { api: { post: async (...args) => { calls.push(args); return { data: created }; } } },
  });
  assert.equal(await propertyApi.createContact("test property", payload), created);
  assert.deepEqual(calls, [["/properties/test%20property/contacts/", payload]]);
});

test("contact mutation refreshes property data and lets failed requests be retried manually", async () => {
  const calls = [], invalidations = [];
  let fail = false;
  const { useCreatePropertyContact } = loadModule("../../../hooks/usePropertyContacts.ts", {
    "@/services/property.endpoints": { propertyApi: { createContact: async (...args) => {
      calls.push(args);
      if (fail) throw new Error("Could not save contact");
      return { id: 21, ...payload };
    } } },
    "@/hooks/useProperty": { PROPERTY_QUERY_KEY: ["properties"] },
    "@tanstack/react-query": {
      useMutation: (options) => options,
      useQueryClient: () => ({ invalidateQueries: ({ queryKey }) => invalidations.push(Array.from(queryKey)) }),
    },
  });
  const mutation = useCreatePropertyContact();
  await mutation.mutationFn({ slug: "test-stay", payload });
  mutation.onSuccess();
  assert.equal(mutation.retry, false);
  assert.deepEqual(calls, [["test-stay", payload]]);
  assert.deepEqual(invalidations, [["properties"]]);
  fail = true;
  await assert.rejects(mutation.mutationFn({ slug: "test-stay", payload }), /Could not save contact/);
  assert.equal(calls.length, 2);
});
