# 9Wolf Android release signing

## Keep updates installable

All EAS Android release profiles use the Expo-managed remote credential. Keep
the existing Android keystore for `com.ninewolf.app`; do not reset, replace, or
generate another key for an update. A different signing certificate prevents
Android from installing an APK over an existing 9Wolf installation.

For recovery, use the Android credentials page for the existing Expo project
and restore the existing keystore. Never commit a keystore, password, alias, or
private key to this repository.

The GitHub release workflow signs with its protected repository secrets. Its
`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` must
refer to the same Android key used by EAS. The workflow compares both APKs to
the existing public certificate fingerprint and refuses to publish if either
one differs.

## Verify before sharing

Before sharing any new preview APK, compare its signer to the last APK that
users can install:

```sh
apksigner verify --print-certs 9wolf-mobile.apk
```

The `Signer #1 certificate SHA-256 digest` must exactly match:

```text
C8:2B:2C:1A:AD:51:35:D5:A2:7A:73:55:97:22:8E:DA:21:74:15:C5:0A:26:E8:65:D9:13:E0:F2:08:89:0D:AA
```

This fingerprint was extracted from the preview APK built on 2026-11-30. Do
not share a later APK if the command fails, the certificate differs, or the
build used the debug keystore.
