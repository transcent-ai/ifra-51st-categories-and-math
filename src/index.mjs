import { readFileSync } from "node:fs";

/** The 12 IFRA 51st Amendment categories, 18 with subcategories. Definitions only, no limits. */
export const IFRA_CATEGORIES = JSON.parse(
  readFileSync(new URL("../data/ifra-51st-categories.json", import.meta.url), "utf8"),
);

function check(ok, message) {
  if (!ok) throw new RangeError(message);
}

/** Return the pure aromatic material weight (g) inside a weighed dilution. */
export function pureFromSolution(solutionGrams, strengthPct) {
  check(solutionGrams >= 0 && strengthPct >= 0 && strengthPct <= 100, "Expected solutionGrams >= 0 and 0 <= strengthPct <= 100");
  return solutionGrams * (strengthPct / 100);
}

/** Return the solution weight (g) required to deliver a target weight of pure material. */
export function solutionFromPure(pureGrams, strengthPct) {
  check(pureGrams >= 0 && strengthPct > 0 && strengthPct <= 100, "Expected pureGrams >= 0 and 0 < strengthPct <= 100");
  return pureGrams / (strengthPct / 100);
}

/** Compute stock solution and solvent weights (g) to prepare a weaker solution from a stock. */
export function serialDilution(stockStrengthPct, targetStrengthPct, totalGrams) {
  check(
    targetStrengthPct > 0 && targetStrengthPct < stockStrengthPct && stockStrengthPct <= 100 && totalGrams > 0,
    "Expected 0 < targetStrengthPct < stockStrengthPct <= 100 and totalGrams > 0",
  );
  const stockGrams = (targetStrengthPct / stockStrengthPct) * totalGrams;
  return { stockGrams, solventGrams: totalGrams - stockGrams };
}

/** Convert percentage in fragrance concentrate to percentage in the finished consumer product. */
export function finishedProductPercent(inConcentratePct, fragranceLoadPct) {
  check(
    inConcentratePct >= 0 && inConcentratePct <= 100 && fragranceLoadPct >= 0 && fragranceLoadPct <= 100,
    "Expected both percentages from 0 to 100",
  );
  return (inConcentratePct * fragranceLoadPct) / 100;
}

/**
 * Smallest net weight (g) a balance can weigh within a tolerance, at its best repeatability:
 * 2 x 0.41 x readability / tolerance. That is 82 x readability at 1% and 820 x at the 0.10% USP <41> requires.
 */
export function minimumWeighableGrams(readabilityGrams, tolerancePct = 1) {
  check(readabilityGrams > 0 && tolerancePct > 0, "Expected readabilityGrams > 0 and tolerancePct > 0");
  return (2 * 0.41 * readabilityGrams) / (tolerancePct / 100);
}

/**
 * Total each CAS number across direct additions, dilutions and constituents of naturals.
 * Percentages are of the concentrate as weighed, so the solvent in a dilution counts towards the total.
 * Each line: { name, cas?, weightGrams, strengthPct?, constituents?: [{ cas, fractionPct }] }
 */
export function aggregateByCas(lines, fragranceLoadPct = 100) {
  const pure = lines.map((line) => pureFromSolution(line.weightGrams, line.strengthPct ?? 100));
  const weighedGrams = lines.reduce((sum, line) => sum + line.weightGrams, 0);
  const totals = {};
  if (weighedGrams === 0) return totals;

  const add = (cas, name, pureGrams, basis) => {
    const inConcentratePct = (pureGrams / weighedGrams) * 100;
    const finishedProductPct = finishedProductPercent(inConcentratePct, fragranceLoadPct);
    const entry = (totals[cas] ??= { cas, inConcentratePct: 0, finishedProductPct: 0, sources: [] });
    entry.inConcentratePct += inConcentratePct;
    entry.finishedProductPct += finishedProductPct;
    entry.sources.push({ name, basis, finishedProductPct });
  };

  lines.forEach((line, i) => {
    if (line.cas) add(line.cas, line.name, pure[i], "direct");
    for (const c of line.constituents ?? []) add(c.cas, line.name, pureFromSolution(pure[i], c.fractionPct), "constituent");
  });
  return totals;
}
