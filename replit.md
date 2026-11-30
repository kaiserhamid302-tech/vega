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
- EAS project: `@ninewolfs-team/ninewolf` (project ID `94d7e339-6f3f-4cf9-873d-0849ee9517de`), linked and confirmed by read-only Expo queries.
- Google Play submission credentials: not configured; upstream submission settings were removed.
- GitHub source: the local `origin` is `kaiserhamid302-tech/vega`, but `origin/main` is four commits behind this workspace and has no `apps/android/` source. The Expo project's repository connection has not been verified.
- Release signing: Expo Build can manage its own project credentials, but the inherited signing plugin also reads custom `MYAPP_UPLOAD_*` variables and falls back to the debug keystore when they are absent. Confirm the effective signing in build logs before distributing any APK.

The existing `development` and `preview` EAS profiles describe APK outputs. The `preview` profile is an APK release build. No EAS build, emulator session, or submission has been run. The correct source must first be available on a GitHub ref connected to this Expo project. Do not submit a build.

## Licensing

The pinned upstream source is under the PolyForm Noncommercial License 1.0.0. The upstream `LICENSE` and `NOTICE` files are preserved. Commercial use, paid access, advertising, or inclusion in a commercial product requires a separate commercial license from the rights holder. This is a technical summary, not legal advice.

## Current scope and known gaps

- Only the Android source is imported in the canonical `apps/android/` path. A separate Web app and Live TV feature have not been added.
- Provider functionality remains the upstream Vega implementation; provider sources and actual playback have not been tested in this environment.
- The app still needs an independently signed development APK for native device testing.
