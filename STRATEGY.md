# Strategy

The bot keeps a short price history and evaluates each asset independently. It buys 20% of estimated total holdings when the close is more than 1.2% below its trailing 24-candle average and the latest five-candle movement is not worse than -3.5%. It sells the entire position when price recovers above its average, momentum weakens after a partial recovery, or a severe continuing decline triggers the loss rule.

A portfolio-level estimate tracks held positions against their entry prices. After a 5% estimated drawdown, buys pause for six candles; beyond 11%, held positions are closed. Pending orders fill only when that asset's next candle arrives exactly 900,000 milliseconds later. The bot processes the full input stream, including the replay's final candles, and uses only the input candles and deterministic arithmetic.
