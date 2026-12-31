import assert from "node:assert/strict";
import test from "node:test";
import {
  IFRA_CATEGORIES,
  aggregateByCas,
  finishedProductPercent,
  minimumWeighableGrams,
  pureFromSolution,
  serialDilution,
  solutionFromPure,
} from "../src/index.mjs";

const approx = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("IFRA 51st category list covers all 18 subcategories", () => {
  assert.equal(IFRA_CATEGORIES.length, 18);
  assert.ok(IFRA_CATEGORIES.some((c) => c.code === "4"));
  assert.ok(IFRA_CATEGORIES.some((c) => c.code === "5A"));
  assert.ok(IFRA_CATEGORIES.some((c) => c.code === "9"));
  assert.match(IFRA_CATEGORIES.find((c) => c.code === "11A").name, /without UV exposure/);
  assert.match(IFRA_CATEGORIES.find((c) => c.code === "11B").name, /with potential UV exposure/);
});

test("dilution and USP 41 balance minimum weight math", () => {
  approx(pureFromSolution(2.5, 10), 0.25);
  approx(solutionFromPure(0.02, 10), 0.2);
  const { stockGrams, solventGrams } = serialDilution(10, 1, 10);
  approx(stockGrams, 1);
  approx(solventGrams, 9);
  approx(finishedProductPercent(0.5, 20), 0.1);
  approx(minimumWeighableGrams(0.001), 0.082);
  approx(minimumWeighableGrams(0.01), 0.82);
  approx(minimumWeighableGrams(0.001, 0.1), 0.82);
});

test("aggregates direct, diluted, and natural carry-over sources by CAS", () => {
  const result = aggregateByCas(
    [
      { name: "Linalool neat", cas: "78-70-6", weightGrams: 5 },
      { name: "Linalool 10% DPG", cas: "78-70-6", weightGrams: 10, strengthPct: 10 }, // 1 g pure
      { name: "Bergamot oil", weightGrams: 4, constituents: [{ cas: "78-70-6", fractionPct: 10 }] }, // 0.4 g pure
    ],
    20, // 20% EDP
  );
  // 5 + 10 + 4 = 19 g weighed, holding 5 + 1 + 0.4 = 6.4 g linalool.
  approx(result["78-70-6"].inConcentratePct, (6.4 / 19) * 100);
  approx(result["78-70-6"].finishedProductPct, (6.4 / 19) * 20);
  assert.equal(result["78-70-6"].sources.length, 3);
});

test("rejects numbers that are not usable", () => {
  assert.throws(() => pureFromSolution(NaN, 10), RangeError);
  assert.throws(() => finishedProductPercent(120, 20), RangeError);
  assert.throws(() => serialDilution(10, 10, 5), RangeError);
  assert.throws(() => minimumWeighableGrams(0), RangeError);
  assert.deepEqual(aggregateByCas([]), {});
});
