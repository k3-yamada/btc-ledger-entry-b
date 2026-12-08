interface Candle { asset?: unknown; t?: unknown; open?: unknown; close?: unknown }
type Side = 'buy' | 'sell';
interface State { prices: number[]; held: boolean; pending: { side: Side; t: number } | null; last: number }

const STEP = 900_000;
const HOLD = '{"action":"hold"}\n';
const states = new Map<string, State>();
let equityPeak = 1;
let equityEstimate = 1;
let buyStoppedUntil = 0;

function decide(raw: string): string {
  let c: Candle;
  try { c = JSON.parse(raw) as Candle; } catch { return HOLD; }
  if (typeof c.asset !== 'string' || !Number.isSafeInteger(c.t) || typeof c.open !== 'string' || typeof c.close !== 'string') return HOLD;
  const t = c.t as number;
  const open = Number(c.open);
  const close = Number(c.close);
  if (!(open > 0) || !(close > 0) || !Number.isFinite(close)) return HOLD;
  let s = states.get(c.asset);
  if (!s) { s = { prices: [], held: false, pending: null, last: close }; states.set(c.asset, s); }
  if (s.pending && t === s.pending.t + STEP) s.held = s.pending.side === 'buy';
  s.pending = null;
  s.last = close;
  s.prices.push(close);
  if (s.prices.length > 36) s.prices.shift();

  // A modest portfolio proxy supports a global drawdown brake without relying on hidden balances.
  equityEstimate = 1;
  for (const v of states.values()) {
    if (v.held && v.prices.length > 1) equityEstimate += (v.last / v.prices[0] - 1) * 0.2;
  }
  if (equityEstimate > equityPeak) equityPeak = equityEstimate;
  const dd = equityPeak > 0 ? 1 - equityEstimate / equityPeak : 0;
  if (dd > 0.05) buyStoppedUntil = Math.max(buyStoppedUntil, t + 6 * STEP);
  if (dd > 0.11 && s.held) {
    s.pending = { side: 'sell', t };
    return '{"action":"sell","pct":100}\n';
  }

  const p = s.prices;
  const n = p.length;
  if (n < 12) return HOLD;
  const fast = p.slice(-8).reduce((a, b) => a + b, 0) / 8;
  const mean = p.slice(-24).reduce((a, b) => a + b, 0) / Math.min(24, n);
  const prior = p.slice(-6, -1).reduce((a, b) => a + b, 0) / 5;
  const deviation = close / mean - 1;
  const momentum = close / prior - 1;
  if (s.held) {
    if (deviation > 0.025 || (deviation > 0.005 && momentum < -0.012) || (deviation < -0.095 && momentum < 0)) {
      s.pending = { side: 'sell', t };
      return '{"action":"sell","pct":100}\n';
    }
  } else if (t < buyStoppedUntil) {
    return HOLD;
  } else if (deviation < -0.010 && momentum > -0.035) {
    s.pending = { side: 'buy', t };
    return '{"action":"buy","pct":20}\n';
  }
  return HOLD;
}

async function* stdinLines(): AsyncGenerator<string> {
  let rest = Buffer.alloc(0);
  for await (const chunk of process.stdin as AsyncIterable<Buffer>) {
    rest = rest.length === 0 ? chunk : Buffer.concat([rest, chunk]);
    for (let nl = rest.indexOf(10); nl !== -1; nl = rest.indexOf(10)) {
      yield rest.subarray(0, nl).toString('utf8');
      rest = rest.subarray(nl + 1);
    }
  }
  if (rest.length) yield rest.toString('utf8');
}

for await (const line of stdinLines()) {
  if (!process.stdout.write(decide(line))) await new Promise<void>((resolve) => process.stdout.once('drain', resolve));
}
