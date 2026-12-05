# btc-ledger-entry-b

[![make.fun · u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![rank](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/k3-yamada/btc-ledger-entry-b/rank.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[![reward](https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/k3-yamada/btc-ledger-entry-b/reward.svg)](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4?utm_source=github&utm_medium=readme&utm_campaign=u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

A range / mean-reversion trading bot for make.fun's [BTC Ledger: Trade 14 Assets, Keep the Most BTC](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4) bounty. It trades ETH, SOL and RAY against BTC on 15-minute candles, buying 20% of estimated holdings when the close sits more than 1.2% below its trailing 24-candle average (and the latest five-candle move is no worse than −3.5%), and selling the whole position on recovery above the average, on weakening momentum after a partial recovery, or on a severe continuing decline. A portfolio-level drawdown brake pauses buys after a 5% estimated drawdown and closes positions beyond 11%. The bot is deterministic: no randomness, no wall-clock, no network.

## Run

```sh
node main.ts
```

The harness sends one JSON candle per asset per step on stdin (`{"asset":"ETH","t":...,"open":"...","close":"..."}`) and the bot answers one JSON line per line (`{"action":"hold"}` / `{"action":"buy","pct":20}` / `{"action":"sell","pct":100}`).

## Measured results (kit grade-local, --driver process, 2 runs byte-identical)

- Practice window: **1.000276843562 BTC** (final 1.013530538004 BTC, worst drawdown 1.3076%, 4 trades: SOL 2, RAY 2)
- Split windows: first half 0.9985, second half 0.9990
- Deterministic: L1 regrade reproduced byte for byte

See `STRATEGY.md` for the full strategy.
