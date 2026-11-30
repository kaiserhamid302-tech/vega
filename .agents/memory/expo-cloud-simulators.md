---
name: Expo cloud simulator availability
description: Current cloud simulator access limitation for the 9Wolf Expo organization.
---

As of 2026-11-30, Expo reported that cloud simulators are not available for the `ninewolfs-team` organization. The approved 15-minute simulator budget remained unused because simulator startup failed before creating a session.

**Why:** A successful EAS APK build does not establish that the app launches on Android. The only local workspace also lacks Android SDK tools, so runtime verification needs a physical device or later Expo simulator access.

**How to apply:** Before promising emulator-based QA or reserving simulator minutes for this organization, check simulator availability. If it remains unavailable, state that runtime testing is blocked and use a physical Android device when the user can provide one.
