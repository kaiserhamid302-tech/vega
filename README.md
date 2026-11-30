# 9Wolf Android

This workspace contains the complete official Vega Android source as the foundation for **9Wolf**. It preserves the original React Native, Expo, TypeScript, and Kotlin implementation rather than recreating the streaming app.

## Verified upstream source

- Repository: <https://github.com/vega-org/vega-app>
- Release tag: `v5.3.2`
- Commit: `ff686ff6affaad8b7bf92667a345cb1b04eb3605`
- Canonical app directory: [`apps/android`](apps/android)
- Imported tracked files: 740, matching the pinned source snapshot

The original `package-lock.json`, upstream `LICENSE`, and `NOTICE` are retained. Replit uses the additional `pnpm-lock.yaml` for dependency installation without replacing the upstream lockfile.

## Quick start

From the workspace root:

```sh
pnpm --dir apps/android install --frozen-lockfile
pnpm --dir apps/android run build:sandbox
pnpm --dir apps/android exec expo start --dev-client
```

The final command serves JavaScript to an already-built custom development client; it does not build or install an APK. This source depends on custom native modules and cannot run with stock Expo Go. Native compilation is currently blocked in this Replit container because Java, Gradle, Android SDK, and `adb` are not installed.

See [`replit.md`](replit.md) for development instructions, platform limitations, app identity, and license notes.
