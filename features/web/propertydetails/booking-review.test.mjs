import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const requireDependency = createRequire(import.meta.url);
const testDirectory = path.dirname(fileURLToPath(import.meta.url));

function loadTypeScript(filename, mocks, globals = {}) {
  const loadedModule = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2017 },
  }).outputText;
  vm.runInNewContext(source, {
    module: loadedModule, exports: loadedModule.exports,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : requireDependency(name),
    ...globals,
  }, { filename });
  return loadedModule.exports;
}

const booking = {
  property_name: "Test stay", destination: "Nairobi", accommodation_type: "cabin",
  check_in: "2026-12-01", check_out: "2026-12-03", nights: 2,
  number_of_adults: 2, number_of_children: 0,
  guest: { fullName: "Test Guest", email: "guest@example.com", phone: "", idNumber: "" },
  pricing: { total_amount: "100.00", total_nights: 2, currency: "EUR" },
};
const validPromo = {
  valid: true, code: "SAVE50", discount_type: "percentage", discount_value: 50,
  discount_amount: 50, final_amount: 50, message: "50% discount applied!",
};

function renderReview({ code = "", mutation = {}, props = {} } = {}) {
  const effects = [], timers = [], confirmations = [], validations = [];
  let resets = 0, inputValue = code;
  const promo = {
    reset: () => { resets++; },
    mutate: (payload) => validations.push(payload),
    ...mutation,
  };
  const { default: Review } = loadTypeScript(path.join(testDirectory, "booking-review.tsx"), {
    react: { useState: () => [code, (value) => { inputValue = value; }], useEffect: (effect) => effects.push(effect) },
    "lucide-react": new Proxy({}, { get: () => "svg" }),
    "@/components/ui/button": { Button: "button" },
    "@/types/category.types": { ACCOMMODATION_TYPES: [] },
    "@/hooks/usePromo": { useValidatePromoCode: () => promo },
    "./bookingpreview.css": {},
  }, {
    setTimeout: (callback, delay) => { const timer = { callback, delay }; timers.push(timer); return timer; },
    clearTimeout: (timer) => { timer.cancelled = true; },
  });
  const tree = Review({ booking, onBack() {}, onConfirm: (value) => confirmations.push(value), isPending: false, isCalculating: false, canConfirm: true, ...props });
  const nodes = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(visit);
    nodes.push(node);
    visit(node.props?.children);
  }
  visit(tree);
  return {
    find: (className) => nodes.find((node) => node.props?.className === className)?.props,
    input: nodes.find((node) => node.props?.id === "booking-promo-code").props,
    effects, timers, confirmations, validations,
    get resets() { return resets; }, get inputValue() { return inputValue; },
  };
}

function current(data = validPromo) {
  return { variables: { code: "SAVE50", booking_amount: 100 }, data };
}

test("promo hook posts the preview payload to the correct endpoint without automatic retries", async () => {
  const calls = [];
  const { promoApi } = loadTypeScript(path.resolve(testDirectory, "../../../services/promo.endpoints.ts"), {
    "@/lib/axios": { api: { post: async (...args) => { calls.push(args); return { data: validPromo }; } } },
  });
  const { useValidatePromoCode } = loadTypeScript(path.resolve(testDirectory, "../../../hooks/usePromo.ts"), {
    "@/services/promo.endpoints": { promoApi },
    "@tanstack/react-query": { useMutation: (options) => options },
  });
  const options = useValidatePromoCode();
  const payload = { code: "SAVE50", booking_amount: 100 };
  assert.equal(await options.mutationFn(payload), validPromo);
  assert.deepEqual(calls, [["/promos/validate/", payload]]);
  assert.equal(options.retry, false);
});

test("validation trims the code, debounces the request, and cancels the timer on changes", () => {
  const view = renderReview({ code: " SAVE50 " });
  assert.equal(view.find("preview-confirm").disabled, true);
  const cleanup = view.effects[0]();
  assert.equal(view.timers[0].delay, 500);
  view.timers[0].callback();
  assert.equal(JSON.stringify(view.validations), JSON.stringify([{ code: "SAVE50", booking_amount: 100 }]));
  cleanup();
  assert.equal(view.timers[0].cancelled, true);
});

test("applied discount shows the final total and submits the validated code", () => {
  const view = renderReview({ code: "SAVE50", mutation: current() });
  assert.ok(view.find("preview-promo-breakdown"));
  assert.equal(view.find("preview-total").children[1].props.children, "€50.00");
  assert.equal(view.find("preview-confirm").disabled, false);
  view.find("preview-confirm").onClick();
  assert.deepEqual(view.confirmations, ["SAVE50"]);
  view.find("preview-promo-success").children[1].props.onClick();
  assert.equal(view.inputValue, "");
  assert.equal(view.resets, 1);
});

test("full discount supports a zero final total", () => {
  const view = renderReview({ code: "SAVE50", mutation: current({ ...validPromo, discount_amount: 100, final_amount: 0 }) });
  assert.equal(view.find("preview-total").children[1].props.children, "€0.00");
  assert.equal(view.find("preview-confirm").disabled, false);
});

test("API decimal strings show the supplied 10% discount and enable confirmation", () => {
  const response = {
    valid: true, code: "KIF-DG4V28MS", discount_type: "percentage", discount_value: 10,
    message: "10% discount applied!", discount_amount: "300.00", final_amount: "2700.00",
  };
  const view = renderReview({
    code: response.code,
    mutation: { variables: { code: response.code, booking_amount: 3000 }, data: response },
    props: { booking: { ...booking, pricing: { ...booking.pricing, total_amount: "3000.00" } } },
  });
  const breakdown = view.find("preview-promo-breakdown").children;
  assert.equal(breakdown[0].props.children[1].props.children, "€3,000.00");
  assert.equal(breakdown[1].props.children[1].props.children.join(""), "-€300.00");
  assert.equal(view.find("preview-total").children[1].props.children, "€2,700.00");
  assert.equal(view.find("preview-promo-error"), undefined);
  assert.equal(view.find("preview-confirm").disabled, false);
  view.find("preview-confirm").onClick();
  assert.deepEqual(view.confirmations, [response.code]);
});

test("decimal string zero supports a fully discounted booking", () => {
  const view = renderReview({ code: "SAVE50", mutation: current({ ...validPromo, discount_amount: "100.00", final_amount: "0.00" }) });
  assert.equal(view.find("preview-total").children[1].props.children, "€0.00");
  assert.equal(view.find("preview-confirm").disabled, false);
});

test("invalid, failed, malformed, pending, and stale validation cannot silently book at full price", () => {
  const cases = [
    current({ valid: false, code: "SAVE50", error: "Expired" }),
    { ...current(undefined), data: undefined, isError: true, error: { response: { data: { error: "This promo code does not exist." } } } },
    current({ ...validPromo, final_amount: 70 }),
    current({ ...validPromo, discount_amount: -50, final_amount: 150 }),
    current({ ...validPromo, final_amount: NaN }),
    ...["", " ", null, false, undefined, "invalid", "Infinity", "-1.00"].map((final_amount) =>
      current({ ...validPromo, discount_amount: "100.00", final_amount })),
    current({ ...validPromo, discount_amount: "300.00", final_amount: "2700.00" }),
    { ...current(), isPending: true },
    { ...current(), variables: { code: "OLD", booking_amount: 100 } },
    { ...current(), variables: { code: "SAVE50", booking_amount: 200 } },
  ];
  for (const mutation of cases) {
    const view = renderReview({ code: "SAVE50", mutation });
    assert.equal(view.find("preview-confirm").disabled, true);
    assert.equal(view.find("preview-promo-breakdown"), undefined);
    view.find("preview-confirm").onClick();
    assert.deepEqual(view.confirmations, []);
  }
});

test("API errors appear in feedback and malformed discounts can be retried", () => {
  const failed = renderReview({ code: "SAVE50", mutation: { ...current(), isError: true, data: undefined, error: { response: { data: { error: "This promo code does not exist." } } } } });
  assert.equal(failed.find("preview-promo-error").children, "This promo code does not exist.");
  const malformed = renderReview({ code: "SAVE50", mutation: current({ ...validPromo, final_amount: undefined }) });
  malformed.find("preview-retry").onClick();
  assert.equal(malformed.resets, 1);
});

test("clearing the optional code allows an undiscounted booking", () => {
  const view = renderReview();
  assert.equal(view.find("preview-confirm").disabled, false);
  view.find("preview-confirm").onClick();
  assert.deepEqual(view.confirmations, [undefined]);
  view.input.onChange({ target: { value: "NEW" } });
  assert.equal(view.inputValue, "NEW");
  assert.equal(view.resets, 1);
});

test("unavailable or recalculating prices cannot validate or confirm", () => {
  for (const props of [
    { isCalculating: true }, { isPending: true }, { canConfirm: false },
    ...[undefined, { total_amount: "bad" }, { total_amount: -1 }].map((pricing) => ({ booking: { ...booking, pricing } })),
  ]) {
    const view = renderReview({ code: "SAVE50", props });
    view.effects[0]();
    assert.equal(view.timers.length, 0);
    assert.equal(view.find("preview-confirm").disabled, true);
  }
});
