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

const categories = loadModule("../../../types/category.types.ts");
const { propertyPricingSchema } = loadModule("./pricing-schema.ts", { "@/types/category.types": categories });
const payload = {
  accommodation_type: "master_bedroom", guest_type: "international", stay_type: "short_term",
  number_of_guests: 2, min_nights: 1, max_nights: 7,
  price_per_night: "300.00", weekly_price: "1800.00", includes_breakfast: true, includes_fullboard: false,
};

test("pricing form converts count inputs and preserves decimal strings and meal flags", () => {
  const parsed = propertyPricingSchema.parse({ ...payload, number_of_guests: "2", min_nights: "1", max_nights: "7" });
  assert.equal(JSON.stringify(parsed), JSON.stringify(payload));
  assert.equal(propertyPricingSchema.safeParse({ ...payload, max_nights: "0" }).success, true);
});

test("pricing rejects invalid ranges, amounts, counts, and unknown option values", () => {
  for (const override of [
    { min_nights: 5, max_nights: 2 }, { number_of_guests: 0 }, { number_of_guests: 1.5 },
    { min_nights: 0 }, { max_nights: -1 }, { number_of_guests: 4294967296 },
    { price_per_night: "" }, { price_per_night: "-1.00" }, { price_per_night: "12.345" },
    { weekly_price: "Infinity" }, { accommodation_type: "fake" }, { guest_type: "fake" }, { stay_type: "fake" },
  ]) assert.equal(propertyPricingSchema.safeParse({ ...payload, ...override }).success, false, JSON.stringify(override));
});

test("pricing uses POST with the property slug and exact API payload", async () => {
  const calls = [];
  const created = { id: 17, ...payload };
  const { propertyApi } = loadModule("../../../services/property.endpoints.ts", {
    "@/lib/axios": { api: { post: async (...args) => { calls.push(args); return { data: created }; } } },
  });
  assert.equal(await propertyApi.createPricing("test property", payload), created);
  assert.deepEqual(calls, [["/properties/test%20property/pricing/", payload]]);
});

test("creating a rate refreshes property tables and calculated booking prices", async () => {
  const calls = [], invalidations = [];
  const { useCreatePropertyPricing } = loadModule("../../../hooks/usePropertyPricing.ts", {
    "@/services/property.endpoints": { propertyApi: { createPricing: async (...args) => { calls.push(args); return { id: 17, ...payload }; } } },
    "@/hooks/useProperty": { PROPERTY_QUERY_KEY: ["properties"] },
    "@tanstack/react-query": {
      useMutation: (options) => options,
      useQueryClient: () => ({ invalidateQueries: ({ queryKey }) => invalidations.push(Array.from(queryKey)) }),
    },
  });
  const mutation = useCreatePropertyPricing();
  await mutation.mutationFn({ slug: "test-stay", payload });
  mutation.onSuccess();
  assert.equal(mutation.retry, false);
  assert.deepEqual(calls, [["test-stay", payload]]);
  assert.deepEqual(invalidations, [["properties"], ["booking-price"]]);
});
