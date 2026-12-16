# Pendura

Pendura suas contas com seus amigos.

Ionic 9 + Vue 3 + TypeScript app, built with Vite and Capacitor.

## Requirements

- Node.js LTS
- pnpm
- Android Studio (Android) and Xcode (iOS) for native builds

## Development

```sh
pnpm install
pnpm dev
```

## Build

```sh
pnpm build
```

## Tests

```sh
pnpm test:unit      # Vitest
pnpm test:e2e       # Playwright (requires `pnpm exec playwright install`)
```

## Native platforms

The web assets are synced with Capacitor:

```sh
pnpm build
pnpm exec cap sync
pnpm exec cap open android
pnpm exec cap open ios
```

The app id is `cua.li.ti.pendura`.

## Data

Data is kept in `localStorage` with the same keys and schema as the legacy
Ionic 1 app (`Pendura.pendings` and `Pendura.active`), so existing data keeps
working after the upgrade.
