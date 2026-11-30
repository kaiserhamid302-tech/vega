# 9Wolf Android

9Wolf is an Android application based on the complete official Vega Android source. The verified source snapshot is Vega `v5.3.2` at commit `ff686ff6affaad8b7bf92667a345cb1b04eb3605`.

## Run and develop

- Install the Android app dependencies from the workspace root:
  `pnpm --dir apps/android install --frozen-lockfile`
- Build the provider sandbox bundle:
  `pnpm --dir apps/android run build:sandbox`
- Start Metro for a previously built custom development client:
  `pnpm --dir apps/android exec expo start --dev-client`
- Run the JavaScript test suite:
  `pnpm --dir apps/android run test -- --runInBand`

This project includes custom Kotlin modules and `expo-dev-client`; stock Expo Go cannot provide those native capabilities. A matching Android development APK must exist before the app can run on a device. The current Replit container has no Java, Gradle, Android SDK, or `adb`, so native APK compilation and device installation are not available here.

## Source and layout

- `apps/android/` — canonical Android source, native modules, assets, plugins, tests, and upstream package files.
- `9wolf/` — the pre-existing imported snapshot, retained unchanged; it is not the canonical baseline.
- `lib/`, `artifacts/`, and `scripts/` — Replit workspace scaffolding, not part of the Android app.

The official `package-lock.json` is preserved. Replit dependency installation uses the additional `pnpm-lock.yaml` and the exact pnpm version declared in `apps/android/package.json`. The Android folder is an independent one-package pnpm workspace; hoisted linking matches the original Metro/Jest assumptions. `expo-modules-core` is an explicit development dependency so the upstream patch-package step can apply its SDK-matched patch.

## App identity and build setup

- Display name: 9Wolf
- Android application ID: `com.ninewolf.app`
- EAS project: `@ninewolfs-team/ninewolf`; linked from the project details supplied by the user and verified through Expo's read-only build list.
- Google Play submission credentials: not configured; upstream submission settings were removed.
- Release signing: requires 9Wolf-owned signing credentials before a release APK can be trusted or distributed.

The existing `development` and `preview` EAS profiles describe APK outputs. The 9Wolf EAS project is now linked, but no EAS build or submission has been run; the EAS project still needs a connected GitHub repository before the remote build can start. Do not submit a build.

## Licensing

The pinned upstream source is under the PolyForm Noncommercial License 1.0.0. The upstream `LICENSE` and `NOTICE` files are preserved. Commercial use, paid access, advertising, or inclusion in a commercial product requires a separate commercial license from the rights holder. This is a technical summary, not legal advice.

## Current scope and known gaps

- Only the Android source is imported in the canonical `apps/android/` path. A separate Web app and Live TV feature have not been added.
- Provider functionality remains the upstream Vega implementation; provider sources and actual playback have not been tested in this environment.
- The app still needs an independently signed development APK for native device testing.
