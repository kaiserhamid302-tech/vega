---
name: NPM install diagnostics
description: Known npm 11 failure behavior and peer-tree mismatch in the approved Vega 5.0.0 baseline.
---

On the approved 9Wolf Apache baseline, npm 11.19.1 can print a generic “package-lock.json is missing” EUSAGE message when Arborist actually stopped on EOVERRIDE: the direct `react-native` npm alias and its root override use different specifications. Inspect npm's debug log before concluding that the lockfile is absent.

After testing an alias-compatible override in a disposable copy, `npm ci --dry-run` exposed a second issue: `react-native-worklets@0.10.1` has a peer dependency on `@react-native/metro-config@*`; npm 11 auto-selected 0.88.1, whose React Native/Metro graph is not recorded in the baseline lockfile (which has React Native TV 0.86.3-0 and Metro 0.84.4).

**Why:** The npm CLI's generic error hid the real failure, and a direct dependency/lockfile comparison missed a transitive peer mismatch.

**How to apply:** Confirm the working directory and tracked lockfile first, then inspect the npm debug log for Arborist's first error. Any proposed peer pin must be validated with the baseline's intended Node 18 CI toolchain; do not infer that the lock was created with legacy peer resolution or suppress peer checks.
