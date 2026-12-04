# BTC Ledger Bot

[![make.fun](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/himiiiuuu/btc-ledger-01/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/himiiiuuu/btc-ledger-01/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

Trading bot for the make.fun bounty **BTC Ledger: Trade 14 Assets, Keep the Most BTC**.

## Strategy

ETH-only trend guard (see [STRATEGY.md](STRATEGY.md)):

- Buy 100% of total holdings in ETH on the first ETH candle.
- Sell everything if the 24-bar log return drops below −2% or the 96-bar
  log return drops below −3%.
- Buy back only if the 48-bar log return rises above +3%.
- SOL and RAY are never traded.

Practice window (Dec 1–4 2026, exact integer replay): **score 1.0689**,
final BTC 1.0886, worst drawdown 181 bp, 1 trade. In a mirrored bear
window the same bot scores 0.9453 vs 0.8148 for plain buy-and-hold.

## Run

```sh
node main.ts   # Node 22+, reads candle lines on stdin, answers one JSON decision per line
```

## License

MIT
