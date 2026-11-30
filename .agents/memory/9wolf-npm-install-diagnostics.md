---
name: NPM install diagnostics
description: Known npm 11 failure behavior and peer-tree mismatch in the approved Vega 5.0.0 baseline.
---

On the approved 9Wolf Apache baseline, npm 11.19.1 can print a generic “package-lock.json is missing” EUSAGE message when Arborist actually stopped on EOVERRIDE: the direct `react-native` npm alias and its root override use different specifications. Inspect npm's debug log before concluding that the lockfile is absent.

After testing an alias-compatible override in a disposable copy, `npm ci --dry-run` exposed a second issue: `react-native-worklets@0.10.1` has a peer dependency on `@react-native/metro-config@*`; npm 11 auto-selected 0.88.1, whose React Native/Metro graph is not recorded in the baseline lockfile (which has React Native TV 0.86.3-0 and Metro 0.84.4).

For the SDK 57 source, pnpm's isolated node linker also conflicts with the upstream install/test assumptions: `patch-package` cannot see the Expo modules-core patch target at the app root, and Jest resolves React Native ESM files through `.pnpm` paths that the upstream transform patterns do not allow. Use a hoisted node_modules layout for this app and keep the exact Expo modules-core patch target visible at the root.

**Why:** npm's generic error can hide a resolver failure, while strict pnpm isolation hides packages expected by Metro/Jest and patch-package.

**How to apply:** Confirm the working directory and lockfile first, inspect npm's debug log for Arborist's first error, and use app-local pnpm hoisting when managing this SDK 57 source with pnpm. Keep patch targets at the exact Expo SDK version; do not assume legacy peer resolution or suppress peer checks.
