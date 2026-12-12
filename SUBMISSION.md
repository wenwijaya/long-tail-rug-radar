# Superteam Earn submission — Long Tail: CoinGecko API Hackathon on Solana

Paste-ready text. Fill the two bracketed fields (demo video, profile) before submitting.
Deadline: Wed 16 Dec 2026, 06:59 WIB.

---

**Title:** Long-Tail Rug Radar — a Solana token risk score that shows its work

**Track:** Trading & Financial Markets

**Live demo:** https://wenwijaya.github.io/long-tail-rug-radar/

**GitHub repo:** https://github.com/wenwijaya/long-tail-rug-radar

**Demo video (≤3 min):** [PASTE VIDEO LINK]

**Superteam profile:** https://superteam.fun/earn/t/wenwijaya (@wenwijaya)

**Screenshots:** screenshots/01-bonk-scan.png and screenshots/02-usdc-control.png in the repo

---

**Description:**

Solana's long tail is where people actually get hurt: a token with a $50M
"market cap", $8k of liquidity, mint authority still live, and most of the
supply in a handful of wallets. Existing checkers hide behind one opaque
score or drown you in raw tables.

Long-Tail Rug Radar: paste any Solana mint and get a dashboard plus a
transparent 0–100 risk score where every point is itemised and explained in
plain language. Eight weighted factors — liquidity depth, liquidity vs
market cap, holder concentration, pool age, mint authority, freeze
authority, 30-day drawdown, and CoinGecko listing status. Unknown data
scores mid-range points: absence of evidence is never scored as safety.

The page auto-loads a live BONK scan (27/100, moderate — reserves are under
1% of its $166M cap) and includes preset real tokens (BONK, $WIF, POPCAT,
BOME, USDC as a low-risk control) plus shareable `?mint=` links. A read-only
wallet view lists any wallet's SPL holdings via Solana RPC — no connection,
no signature — and flags each holding by CoinGecko liquidity (illiquid /
thin / deep / no DEX pool), with one-click full scans.

**How CoinGecko API is used:**

CoinGecko on-chain data is the core: every market number comes from it.
`GET /onchain/networks/solana/tokens/{mint}` (price, market cap, FDV, total
reserves, volume, listing id), `.../tokens/{mint}/pools` (per-pool
liquidity, volume, buy/sell counts, pool age), `.../tokens/{mint}/info`
(website, X handle), and `.../pools/{pool}/ohlcv/day` (30-day chart +
drawdown factor). Three key modes share one code path: (1) paste your own
Analyst/Lite/Demo key in the UI — requests go to pro-api.coingecko.com with
`x-cg-pro-api-key`, key stored only in your browser; (2) a zero-dependency
Node proxy (`proxy.js`, key from `.env`) for shared deployments; (3) no-key
default uses CoinGecko's public GeckoTerminal on-chain API — same DEX pool
dataset, same JSON:API shape — so judges can run the demo instantly with no
signup. The header badge always states which source served the data. No mock
data anywhere; presets are real mints fetched live. Disclosure: our free
Analyst key claim was still in flight at build time (key arrives by email),
so the demo defaults to mode 3 and switches to the keyed CoinGecko API the
moment a key is entered.

**How Solana is used:**

Meaningful read-only mainnet integration via public JSON-RPC (multi-endpoint
fallback): `getAccountInfo` on the mint for mint/freeze authority status and
supply (two score factors and the most predictive rug signal),
`getTokenLargestAccounts` for holder concentration, and
`getTokenAccountsByOwner` (SPL Token + Token-2022) for the wallet view.
No wallet connection, no signatures, no transactions.

Data by CoinGecko API (on-chain DEX data; public fallback via GeckoTerminal,
a CoinGecko product) and the Solana public RPC. Not financial advice.
