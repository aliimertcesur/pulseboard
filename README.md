# PulseBoard

<p>
  <a href="https://aliimertcesur.github.io/pulseboard/"><img src="https://img.shields.io/badge/Live_Demo-Try_in_Browser-06B6D4.svg" alt="Live Demo" /></a>
  <a href="https://github.com/aliimertcesur/pulseboard/actions/workflows/ci.yml"><img src="https://github.com/aliimertcesur/pulseboard/actions/workflows/ci.yml/badge.svg" alt="Expo TypeScript CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6.svg" alt="TypeScript Strict" />
</p>

**PulseBoard** is a cross-platform real-time market and watchlist tracker built with **React Native (Expo)**, **TypeScript**, **TanStack Query**, **Zustand**, and **Zod**.

## App Preview

<p align="center">
  <img src="docs/screenshots/dashboard.heic" width="820" alt="PulseBoard Live Market Dashboard" />
</p>

## Key Engineering Highlights

- **Runtime API Schema Validation (`Zod`):** Every external CoinGecko REST response is validated at the boundary before entering UI state, protecting mobile clients from unexpected contract drift.
- **Offline & Rate-Limit Resilience:** Gracefully degrades to a typed local market snapshot (`● CACHED SNAPSHOT`) on network drops or `HTTP 429` rate limits so the user experience never breaks.
- **Server vs. Client State Separation:** Uses **TanStack Query** (`staleTime` + background `refetchInterval`) for remote market caching and **Zustand** for instant client-side watchlist, search, and sort controls.
- **Zero-Dependency Cross-Platform Sparklines:** Renders 7-day normalized price trend bars and expandable allocation drawers using pure React Native primitives across iOS, Android, and Web.

## Project Structure

```text
src/
├── core/
│   ├── theme/             # Dark fintech color tokens
│   └── utils/             # USD, compact market-cap & signed % formatters
└── features/
    └── market/
        ├── api/           # Zod schemas, CoinGecko client & offline snapshot
        ├── domain/        # MarketAsset models & pure filter/sort selectors
        ├── presentation/  # TanStack Query hook, SparklineBars & Dashboard UI
        └── store/         # Zustand watchlist & filter state store
```

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React Native & Expo (iOS, Android, Web) |
| Language | TypeScript (`strict: true`) |
| Server State & Caching | `@tanstack/react-query` |
| Client State | `zustand` |
| Schema Validation | `zod` |
| Testing & CI/CD | `vitest`, GitHub Actions CI & GitHub Pages |

## Getting Started

```bash
# Install dependencies
npm install

# Run strict TypeScript check & automated unit tests
npm run typecheck
npm test

# Launch Expo dev server (iOS, Android Expo Go, or Web)
npx expo start
```

## License

Released under the [MIT License](LICENSE).
