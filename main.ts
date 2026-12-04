// BTC Ledger bot: ETH-only trend guard.
//
// Idea, from the practice window (Dec 1-4 2026, 288 fifteen-minute bars):
//   - ETH, SOL and RAY all drifted up against BTC (+7-10% in 3 days), but
//     15-minute momentum has no usable edge: lag-1 return autocorrelation is
//     ~-0.13 and short-horizon timing strategies all lose to buy-and-hold
//     once the 0.3% fee and the drawdown penalty are counted.
//   - The score is final_BTC * (1 - worst_drawdown), so a deep drawdown
//     hurts twice. The robust play is: be fully invested in the
//     least-volatile asset (ETH: 31bp/bar vs SOL 37bp, RAY 46bp) and only
//     step aside on a sustained breakdown, re-entering only on a strong
//     recovery. In the practice window this never fires (score = buy-and-hold
//     ETH = 1.0689); in a mirrored bear window it cuts the loss from -18.5%
//     (hold) to -5.5%.
//   - ETH only: RAY adds return but its extra volatility trips the guard
//     during ordinary chop, which costs more than it gains.
//
// Rules (all on ETH closes, log returns, causal only):
//   - First ETH line: buy 100% of total holdings.
//   - While invested, sell 100% if the 24-bar log return < -2% or the
//     96-bar log return < -3% (a sustained breakdown, not chop).
//   - While out, buy 100% again only if the 48-bar log return > +3%.
//   - SOL and RAY lines are always answered hold.
// No randomness, no clock, no network: fully deterministic.
import * as readline from "node:readline";

const closes: number[] = [];
let bought = false;
let inPos = false;

const EXIT_24 = -0.02;
const EXIT_96 = -0.03;
const RE_48 = 0.03;

function logRet(k: number): number | null {
  const n = closes.length;
  if (n <= k) return null;
  return Math.log(closes[n - 1] / closes[n - 1 - k]);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", (line: string) => {
  let out = '{"action":"hold"}';
  try {
    const obj = JSON.parse(line);
    // Only act on an ETH line whose close was actually recorded, so a
    // malformed line can never buy/sell or shift the return windows.
    if (obj.asset === "ETH" && typeof obj.close === "string" && /^[0-9]+$/.test(obj.close)) {
      closes.push(Number(BigInt(obj.close)));
      if (!bought) {
        bought = true;
        inPos = true;
        out = '{"action":"buy","pct":100}';
      } else if (inPos) {
        const r24 = logRet(24);
        const r96 = logRet(96);
        if ((r24 !== null && r24 < EXIT_24) || (r96 !== null && r96 < EXIT_96)) {
          inPos = false;
          out = '{"action":"sell","pct":100}';
        }
      } else {
        const r48 = logRet(48);
        if (r48 !== null && r48 > RE_48) {
          inPos = true;
          out = '{"action":"buy","pct":100}';
        }
      }
    }
  } catch {
    // Malformed line: answer hold.
  }
  process.stdout.write(out + "\n");
});
