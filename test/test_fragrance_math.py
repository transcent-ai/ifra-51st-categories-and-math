import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "python"))
from fragrance_math import (
    aggregate_by_cas,
    finished_product_percent,
    load_ifra_categories,
    minimum_weighable_grams,
    pure_from_solution,
    serial_dilution,
)


class TestFragranceMath(unittest.TestCase):
    def test_categories_and_math(self) -> None:
        self.assertEqual(len(load_ifra_categories()), 18)
        self.assertAlmostEqual(pure_from_solution(2.5, 10), 0.25)
        stock, solvent = serial_dilution(10, 1, 10)
        self.assertAlmostEqual(stock, 1.0)
        self.assertAlmostEqual(solvent, 9.0)
        self.assertAlmostEqual(finished_product_percent(0.5, 20), 0.1)
        self.assertAlmostEqual(minimum_weighable_grams(0.001), 0.082)
        self.assertAlmostEqual(minimum_weighable_grams(0.001, 0.1), 0.82)
        with self.assertRaises(ValueError):
            pure_from_solution(float("nan"), 10)

    def test_cross_source_cas_aggregation(self) -> None:
        agg = aggregate_by_cas(
            [
                {"name": "Linalool neat", "cas": "78-70-6", "weight_grams": 5},
                {"name": "Linalool 10%", "cas": "78-70-6", "weight_grams": 10, "strength_pct": 10},
                {"name": "Bergamot", "weight_grams": 4, "constituents": [{"cas": "78-70-6", "fraction_pct": 10}]},
            ],
            fragrance_load_pct=20,
        )
        self.assertAlmostEqual(agg["78-70-6"]["in_concentrate_pct"], 6.4 / 19 * 100)
        self.assertAlmostEqual(agg["78-70-6"]["finished_product_pct"], 6.4 / 19 * 20)


if __name__ == "__main__":
    unittest.main()
