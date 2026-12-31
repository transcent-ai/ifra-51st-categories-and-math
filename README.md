# Perfume dilution calculator functions and IFRA 51st Amendment categories

Small JavaScript and Python helpers for the arithmetic behind a perfume formula, plus the IFRA 51st Amendment category list. No dependencies.

- `pureFromSolution`, `solutionFromPure`: convert between a dilution and the pure material in it
- `serialDilution`: make a weaker solution from a stronger one
- `finishedProductPercent`: from percentage in the concentrate to percentage in the finished product
- `aggregateByCas`: total one substance across neat additions, dilutions and naturals
- `minimumWeighableGrams`: the smallest amount worth weighing on your balance
- `IFRA_CATEGORIES`: the 12 categories, 18 with subcategories, with example products. **It holds no IFRA limits.**

**中文：** 香水調配計算（稀釋、濃度換算、天平最小秤量、按 CAS 號合計）與 IFRA 第 51 次修訂的產品類別。香水稀释与浓度计算，附 IFRA 第 51 次修订产品类别。

Browser versions are available at [transcent.ai/tools/dilution-calculator](https://transcent.ai/tools/dilution-calculator) (dilution), [transcent.ai/tools/perfume-concentration-calculator](https://transcent.ai/tools/perfume-concentration-calculator) (concentrate to finished product), and [transcent.ai/tools/ifra-checker](https://transcent.ai/tools/ifra-checker) (IFRA 51st category check).

## JavaScript

```sh
npm install github:transcent-ai/ifra-51st-categories-and-math
```

```js
import { aggregateByCas, minimumWeighableGrams, serialDilution } from "@transcent-ai/fragrance-math";

serialDilution(10, 1, 10); // { stockGrams: 1, solventGrams: 9 }

const totals = aggregateByCas(
  [
    { name: "Linalool", cas: "78-70-6", weightGrams: 5 },
    { name: "Linalool 10% in DPG", cas: "78-70-6", weightGrams: 10, strengthPct: 10 },
    { name: "Bergamot oil", weightGrams: 4, constituents: [{ cas: "78-70-6", fractionPct: 10 }] },
  ],
  20, // the concentrate is 20% of the finished product
);
totals["78-70-6"].finishedProductPct; // 6.74
```

The 19 g weighed here hold 6.4 g of linalool. Percentages are of the concentrate as weighed, so the DPG counts towards the total. Constituent percentages are yours to supply, for example from a supplier's analysis.

## Smallest weight

`minimumWeighableGrams(readability, tolerancePct)` uses `2 × 0.41 × readability ÷ tolerance`:

| Tolerance | Smallest weight | On a 0.001 g balance |
|---|---|---|
| 1% (default) | 82 × readability | 0.082 g |
| 0.10%, as USP ⟨41⟩ requires | 820 × readability | 0.82 g |

This is the best case for a balance. Yours may need more.

## Python

Clone the repository and add `python/` to your path. The functions have the same names in snake case.

```python
from fragrance_math import serial_dilution

serial_dilution(10, 1, 10)  # (1.0, 9.0)
```

## Sources

Categories follow IFRA's Guidance for the use of the IFRA Standards, 51st Amendment. IFRA is preparing a 52nd Amendment. Check the [current standards](https://ifrafragrance.org/) before you rely on a category. This project is not affiliated with IFRA and does not replace a safety assessment.

## Related

- [EU fragrance allergens](https://github.com/transcent-ai/eu-fragrance-allergens-2023-1545): the 81 Annex III entries as JSON and CSV
- [gcms-peak-table](https://github.com/transcent-ai/gcms-peak-table): read GC-MS peak tables into one format
- [Fragrance material names in Chinese](https://github.com/transcent-ai/fragrance-material-names-zh): 780 materials with CAS numbers

## Licence

[Apache 2.0](LICENSE). Maintained by [Transcent](https://transcent.ai/).
