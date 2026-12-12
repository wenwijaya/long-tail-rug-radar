# 📡 Long-Tail Rug Radar

**Paste a Solana token mint → a transparent rug-risk score that shows its work.**

Built for the **Long Tail: CoinGecko API Hackathon on Solana** (Superteam Earn),
track: **Trading & Financial Markets**.

- **Live demo:** https://wenwijaya.github.io/long-tail-rug-radar/
- **Repo:** https://github.com/wenwijaya/long-tail-rug-radar

The long tail of Solana is where people actually get hurt: a token with a
$50M "market cap", $8k of liquidity, mint authority still live, and 70% of
supply in five wallets. Existing checkers either hide behind a single opaque
score or drown you in raw tables. Rug Radar combines CoinGecko's on-chain DEX
data with live Solana RPC security checks and turns them into **one 0–100 risk
score where every point is itemised and explained in plain language**.

## What it does

1. **Scan any mint** (or tap a preset: BONK, $WIF, POPCAT, BOME, and USDC as a
   low-risk control). The page auto-loads a live BONK scan so judges land on a
   populated dashboard, and scans are shareable via `?mint=<address>`.
2. **Token dashboard** — price, 24h change, market cap, FDV, total liquidity,
   24h volume, top pools with per-pool liquidity / volume / buy-sell counts /
   creation date, and a 30-day daily price chart from the top pool's OHLCV.
3. **Explained risk score** — 8 weighted factors (liquidity depth 25,
   liquidity-vs-market-cap 15, holder concentration 15, pool age 12, mint
   authority 10, freeze authority 8, 30-day drawdown 10, CoinGecko listing 5).
   Each factor shows its points, its maximum, and *why*. Unknown data scores
   mid-range points: absence of evidence is never scored as safety.
4. **On-chain security panel** — mint/freeze authority status, supply, and the
   largest token accounts with % of supply (with the honest caveat that pool
   vaults and CEX wallets inflate concentration).
5. **Read-only wallet view** — paste any wallet address; holdings are listed
   via Solana RPC (no connection, no signature, nothing sent) and each mint is
   quick-flagged by CoinGecko liquidity (⚠ illiquid / thin / deep / no pool),
   with one-click full scans.

## How CoinGecko API is used

CoinGecko on-chain data is the core of the product — every market number on
the page comes from it:

| Endpoint | Used for |
|---|---|
| `GET /onchain/networks/solana/tokens/{mint}` | name, symbol, image, price, market cap, FDV, total reserves, 24h volume, CoinGecko coin id |
| `GET /onchain/networks/solana/tokens/{mint}/pools` | top pools: liquidity, volume, buy/sell transactions, pool age, 24h price change |
| `GET /onchain/networks/solana/tokens/{mint}/info` | website, X handle, listing metadata |
| `GET /onchain/networks/solana/pools/{pool}/ohlcv/day` | 30-day price chart + drawdown factor |

**Key handling (three modes, same code path):**

1. **Your own key in the UI** — paste an Analyst/Lite/Demo key; requests go to
   `pro-api.coingecko.com/api/v3/onchain/…` with `x-cg-pro-api-key` (falling
   back to the Demo host + `x-cg-demo-api-key`). The key lives only in your
   browser's localStorage and is sent only to CoinGecko.
2. **Server proxy** — `proxy.js` (zero-dependency Node) reads
   `COINGECKO_API_KEY` from the environment (see `.env.example`) and forwards
   `/cg/*`, so a shared deployment never exposes the key to browsers.
3. **No key (public demo default)** — falls back to CoinGecko's public
   **GeckoTerminal** on-chain API (`api.geckoterminal.com/api/v2/…`), which
   serves the same DEX pool dataset in the same JSON:API shape, so the demo
   works instantly for judges with no signup. The header badge always states
   which source served the data. No mock data is used anywhere: presets are
   real mints fetched live.

> Disclosure: at build time our free Analyst key claim was still in flight
> (key arrives by email), so the shipped demo defaults to mode 3 and switches
> to the keyed CoinGecko API the moment a key is entered. The keyed path was
> implemented against the documented on-chain endpoints and auth headers.

## How Solana is used

Meaningful, read-only mainnet integration via public JSON-RPC (multiple
endpoints with fallback, since public RPCs rate-limit browser origins):

- `getAccountInfo` (jsonParsed) on the mint → **mint authority** and
  **freeze authority** status + supply/decimals — two of the eight score
  factors, and the single most predictive rug signal.
- `getTokenLargestAccounts` → **holder concentration** (top-10 % of supply).
- `getTokenAccountsByOwner` (both SPL Token and Token-2022 programs) → the
  read-only wallet view; each holding is then priced/flagged via CoinGecko.

No wallet connection, no signatures, no transactions, no funds ever move.

## Run it

Static, zero build step, zero dependencies:

```bash
git clone https://github.com/wenwijaya/long-tail-rug-radar
cd long-tail-rug-radar
python3 -m http.server 8000        # or any static host / GitHub Pages
# open http://localhost:8000
```

With a CoinGecko key kept server-side:

```bash
cp .env.example .env               # fill in COINGECKO_API_KEY
COINGECKO_API_KEY=... node proxy.js   # http://localhost:8787
```

## Screenshots

| BONK scan (moderate risk, 27/100) | USDC control |
|---|---|
| ![BONK scan](screenshots/01-bonk-scan.png) | ![USDC control](screenshots/02-usdc-control.png) |

Screenshots rendered headlessly from live CoinGecko + Solana RPC responses
captured 2026-12-12 (largest-accounts RPC was rate-limited at capture time and
is shown honestly as "unknown" in the factor list).

## Honest limitations

- The score is a heuristic over public data, not financial advice and not a
  guarantee. A low score can still rug; a high score can still moon.
- Holder concentration includes DEX pool vaults and CEX wallets, so it is an
  upper bound.
- Public RPC + public GeckoTerminal tiers rate-limit; the app degrades
  gracefully (unknown factors, retry hints) and a CoinGecko key removes most
  of that friction.

## Attribution

Data by [CoinGecko API](https://www.coingecko.com/en/api) (on-chain DEX data;
public fallback via [GeckoTerminal](https://www.geckoterminal.com), a
CoinGecko product) and the Solana public RPC.

MIT licensed.
