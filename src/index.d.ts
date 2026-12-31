export interface IfraCategory {
  code: string;
  name: string;
  phototoxicity_basis: "leave_on" | "rinse_off" | "not_applicable";
  examples: string[];
}

export interface FormulaLineInput {
  name: string;
  cas?: string;
  weightGrams: number;
  strengthPct?: number;
  constituents?: Array<{ cas: string; fractionPct: number }>;
}

export interface CasAggregation {
  cas: string;
  inConcentratePct: number;
  finishedProductPct: number;
  sources: Array<{ name: string; basis: "direct" | "constituent"; finishedProductPct: number }>;
}

export const IFRA_CATEGORIES: IfraCategory[];
export function pureFromSolution(solutionGrams: number, strengthPct: number): number;
export function solutionFromPure(pureGrams: number, strengthPct: number): number;
export function serialDilution(
  stockStrengthPct: number,
  targetStrengthPct: number,
  totalGrams: number,
): { stockGrams: number; solventGrams: number };
export function finishedProductPercent(inConcentratePct: number, fragranceLoadPct: number): number;
export function minimumWeighableGrams(readabilityGrams: number, tolerancePct?: number): number;
export function aggregateByCas(
  lines: FormulaLineInput[],
  fragranceLoadPct?: number,
): Record<string, CasAggregation>;
