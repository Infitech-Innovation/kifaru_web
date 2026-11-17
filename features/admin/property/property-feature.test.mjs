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
const { propertyFeatureSchema } = loadModule("./feature-schema.ts", { "@/types/category.types": categories });
const payload = { feature_type: "outdoor", name: "Infinity pool", description: "A pool overlooking the garden.", icon: "waves" };

test("feature form trims text, allows blank optional fields, and requires a known type and name", () => {
  const parsed = propertyFeatureSchema.parse({ ...payload, name: " Infinity pool ", icon: " waves " });
  assert.equal(JSON.stringify(parsed), JSON.stringify(payload));
  assert.equal(propertyFeatureSchema.safeParse({ ...payload, description: "", icon: "" }).success, true);
  for (const feature_type of ["outdoor", "indoor", "service", "unique"]) {
    assert.equal(propertyFeatureSchema.safeParse({ ...payload, feature_type }).success, true);
  }
  for (const override of [{ name: " " }, { feature_type: "fake" }]) {
    assert.equal(propertyFeatureSchema.safeParse({ ...payload, ...override }).success, false);
  }
});

test("feature creation posts all four fields to the property slug's features endpoint", async () => {
  const calls = [];
  const created = { id: 22, ...payload };
  const { propertyApi } = loadModule("../../../services/property.endpoints.ts", {
    "@/lib/axios": { api: { post: async (...args) => { calls.push(args); return { data: created }; } } },
  });
  assert.equal(await propertyApi.createFeature("test property", payload), created);
  assert.deepEqual(calls, [["/properties/test%20property/features/", payload]]);
});

test("feature mutation refreshes property listings and preserves request errors for manual retry", async () => {
  const calls = [], invalidations = [];
  let fail = false;
  const { useCreatePropertyFeature } = loadModule("../../../hooks/usePropertyFeatures.ts", {
    "@/services/property.endpoints": { propertyApi: { createFeature: async (...args) => {
      calls.push(args);
      if (fail) throw new Error("Could not save feature");
      return { id: 22, ...payload };
    } } },
    "@/hooks/useProperty": { PROPERTY_QUERY_KEY: ["properties"] },
    "@tanstack/react-query": {
      useMutation: (options) => options,
      useQueryClient: () => ({ invalidateQueries: ({ queryKey }) => invalidations.push(Array.from(queryKey)) }),
    },
  });
  const mutation = useCreatePropertyFeature();
  await mutation.mutationFn({ slug: "test-stay", payload });
  mutation.onSuccess();
  assert.equal(mutation.retry, false);
  assert.deepEqual(calls, [["test-stay", payload]]);
  assert.deepEqual(invalidations, [["properties"]]);
  fail = true;
  await assert.rejects(mutation.mutationFn({ slug: "test-stay", payload }), /Could not save feature/);
  assert.equal(calls.length, 2);
});
