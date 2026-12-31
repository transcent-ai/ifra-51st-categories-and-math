"""Zero-dependency Python perfumery dilution, IFRA category, and CAS aggregation math."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

_CAT_PATH = Path(__file__).resolve().parent.parent / "data" / "ifra-51st-categories.json"


def load_ifra_categories() -> list[dict[str, Any]]:
    return json.loads(_CAT_PATH.read_text(encoding="utf-8"))


def pure_from_solution(solution_grams: float, strength_pct: float) -> float:
    if not solution_grams >= 0 or not (0 <= strength_pct <= 100):
        raise ValueError("Expected solution_grams >= 0 and 0 <= strength_pct <= 100")
    return solution_grams * (strength_pct / 100.0)


def solution_from_pure(pure_grams: float, strength_pct: float) -> float:
    if not pure_grams >= 0 or not (0 < strength_pct <= 100):
        raise ValueError("Expected pure_grams >= 0 and 0 < strength_pct <= 100")
    return pure_grams / (strength_pct / 100.0)


def serial_dilution(stock_strength_pct: float, target_strength_pct: float, total_grams: float) -> tuple[float, float]:
    if not (0 < target_strength_pct < stock_strength_pct <= 100) or not total_grams > 0:
        raise ValueError("Expected 0 < target_strength_pct < stock_strength_pct <= 100 and total_grams > 0")
    stock_grams = (target_strength_pct / stock_strength_pct) * total_grams
    return stock_grams, total_grams - stock_grams


def finished_product_percent(in_concentrate_pct: float, fragrance_load_pct: float) -> float:
    if not (0 <= in_concentrate_pct <= 100) or not (0 <= fragrance_load_pct <= 100):
        raise ValueError("Expected both percentages from 0 to 100")
    return (in_concentrate_pct * fragrance_load_pct) / 100.0


def minimum_weighable_grams(readability_grams: float, tolerance_pct: float = 1.0) -> float:
    """Smallest net weight at a balance's best repeatability: 2 x 0.41 x readability / tolerance.

    That is 82 x readability at 1% and 820 x at the 0.10% USP <41> requires.
    """
    if not (readability_grams > 0 and tolerance_pct > 0):
        raise ValueError("Expected readability_grams > 0 and tolerance_pct > 0")
    return 2 * 0.41 * readability_grams / (tolerance_pct / 100.0)


def aggregate_by_cas(lines: list[dict[str, Any]], fragrance_load_pct: float = 100.0) -> dict[str, dict[str, Any]]:
    """Total each CAS number across direct additions, dilutions and constituents of naturals.

    Percentages are of the concentrate as weighed, so the solvent in a dilution counts towards the total.
    """
    pure = [pure_from_solution(line["weight_grams"], line.get("strength_pct", 100.0)) for line in lines]
    weighed = sum(line["weight_grams"] for line in lines)
    totals: dict[str, dict[str, Any]] = {}
    if weighed == 0:
        return totals

    def add(cas: str, name: str, pure_grams: float, basis: str) -> None:
        in_conc = pure_grams / weighed * 100.0
        finished = finished_product_percent(in_conc, fragrance_load_pct)
        entry = totals.setdefault(cas, {"cas": cas, "in_concentrate_pct": 0.0, "finished_product_pct": 0.0, "sources": []})
        entry["in_concentrate_pct"] += in_conc
        entry["finished_product_pct"] += finished
        entry["sources"].append({"name": name, "basis": basis, "finished_product_pct": finished})

    for line, grams in zip(lines, pure):
        if line.get("cas"):
            add(line["cas"], line["name"], grams, "direct")
        for c in line.get("constituents") or []:
            add(c["cas"], line["name"], pure_from_solution(grams, c["fraction_pct"]), "constituent")
    return totals
