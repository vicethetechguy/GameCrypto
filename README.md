# GameCrypto

**Where Crypto Predictions Become Battles.**

Predict markets. Battle players. Earn rewards.

GameCrypto is a competitive crypto **prediction battle** platform. Players don't buy or trade crypto — they build a virtual basket from real top-100 market assets, stake an entry, and battle head-to-head on **live market movements**. Skill over luck; every result is deterministic and auditable.

## Live demo

Open [`index.html`](./index.html) directly in any modern browser — no build step, no server, no install.

## Features

- **Home** — live balance chart, prize-pool & player stats, live battles, real top movers
- **Battle Arena** — filterable lobby (live / upcoming / finished)
- **Live Battle** — countdown, prize pool, live multi-player basket-performance chart, live leaderboard, basket reveal, battle stats (incl. 10% platform fee), and battle chat
- **Create Battle** — configure token / duration / players / entry, then a basket builder that enforces exactly 100% allocation
- **Markets** — live top-100 assets (searchable) — the eligible basket universe
- **Leaderboard** — global / season / country / creators, with podium
- **Wallet** — GCT balance + **GC Spark** reward currency
- **Profile** — stats, badges, battle history, performance trend

## Tech

Single-file front end: **React 18** (via CDN) + **Babel standalone** + **Tailwind CSS** + **Satoshi** (Fontshare). Custom SVG charts (no chart library). Live prices from the **CoinGecko** public API (60s polling) with a seed-data fallback so the UI never breaks offline. Battle price paths are seeded/deterministic to honor the "every result auditable" product principle.

## Brand

Violet `#7D39EB` · Lime `#C6FF33` · Black `#0D0D0D` · violet→lime gradient · Satoshi.

## Status

Front-end prototype. Next: the full product specification and a real backend (schema, API, realtime battle engine).
