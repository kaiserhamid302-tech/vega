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
- GitHub source: the local `origin` is `kaiserhamid302-tech/vega`. Expo is connected to this repository with base directory `/apps/android`; the 9Wolf APK source branch is `ninewolf-apk-build`.
- Release signing: Android EAS release profiles use the existing Expo-managed remote credential. The signing plugin now rejects debug-key fallback, and the GitHub release workflow checks both APK certificates against the recorded 2026-11-30 preview fingerprint. Never reset the Android keystore; compare each new APK certificate before sharing it. See `apps/android/RELEASE_SIGNING.md`.

The `preview` EAS profile creates an APK release build. Build `ce9a8bf3-a81c-48bf-817f-7e188cf55a56` completed as app version `5.3.2`, Android version code `217`; no store submission was made. Expo cloud simulators are not available to the `ninewolfs-team` organization, and this workspace has no Android SDK, emulator, or `adb`, so runtime installation and launch remain unverified.

## Licensing

The pinned upstream source is under the PolyForm Noncommercial License 1.0.0. The upstream `LICENSE` and `NOTICE` files are preserved. Commercial use, paid access, advertising, or inclusion in a commercial product requires a separate commercial license from the rights holder. This is a technical summary, not legal advice.

## Current scope and known gaps

- Only the Android source is imported in the canonical `apps/android/` path; no separate Web app is included.
- The Android app includes a red/green 9Wolf theme and seven main destinations. Movies, Series, and Anime browse sections from the selected upstream provider.
- Live TV lists the public IPTV-org catalog and supports channel search, country/category/language filters, favorites, recent channels, catalog refresh, and multiple locally stored M3U playlists with switching, renaming, and confirmed removal. IPTV-org describes user-submitted streams as publicly available but does not guarantee their licensing or regional availability. Users must only watch streams they are authorized to access.
- Live TV playback is routed through the existing native player using a direct HLS/DASH/MP4 stream URL. It has not been verified on an Android device; some streams may be offline, region-restricted, or unsupported.
- Provider functionality remains the upstream Vega implementation; provider sources and actual playback have not been tested in this environment.
- Android launch and real playback still need testing on a physical Android device or when cloud simulators become available.
