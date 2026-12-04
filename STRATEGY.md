# STRATEGY.md — BTC Ledger bot

## Summary

ETH-only trend guard. Buy 100% of total holdings in ETH on the first ETH
candle, then stay invested unless the trend breaks down badly, and only
re-enter on a strong recovery. SOL and RAY are never traded.

## Rules

All decisions use only past ETH closes (log returns, causal):

1. **Enter:** on the first ETH line, `buy 100%`.
2. **Exit:** while invested, `sell 100%` if the 24-bar log return is below
   −2% **or** the 96-bar log return is below −3%.
3. **Re-enter:** while out, `buy 100%` only if the 48-bar log return is
   above +3%.
4. **Otherwise:** `hold` (including every SOL and RAY line).

No randomness, no wall clock, no network. Fully deterministic: two runs
give identical decisions.

## Why

Measured on the practice window (Dec 1–4 2026, 288 fifteen-minute bars,
replayed with an exact integer ledger simulator):

- ETH, SOL and RAY all drifted up against BTC (+7–10% in 3 days), but
  15-minute momentum has no usable edge: lag-1 return autocorrelation is
  about −0.13 and every short-horizon timing rule tested (moving-average
  crosses, breakouts, momentum exits) lost to buy-and-hold once the 0.3%
  fee per trade and the drawdown penalty are counted.
- The score is `final_BTC × (1 − worst_drawdown)`, so a deep drawdown
  hurts twice. ETH is the least volatile asset against BTC (31 bp/bar vs
  SOL 37 bp, RAY 46 bp), so holding ETH alone had the smallest drawdown
  (181 bp) of any single-asset buy-and-hold.
- The guard never fires in the practice window, so the practice score
  equals buy-and-hold ETH: **score 1.0689, final BTC 1.0886, worst
  drawdown 181 bp, 1 trade**.
- Robustness (same simulator, transformed data):
  - Mirrored bear window (returns negated): score **0.9453** vs 0.8148
    for plain buy-and-hold.
  - Seven shuffled-return worlds: scores 0.998–1.064.
  - Returns halved: 1.0305; returns doubled: 1.0592; returns × −0.5:
    0.9502.
- RAY was tested as a 30% side allocation (practice score 1.0703, barely
  above ETH alone) but its extra volatility trips the guard during ordinary
  chop, which costs more than it gains once the guard is on — so the final
  bot trades ETH only.
- Trailing stops tighter than 2% whipsaw badly (scores 0.92–0.95);
  take-profit overlays add nothing measurable. Both were rejected.
