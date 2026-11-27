---
name: Nested Git handling
description: Preserve upstream history when working inside an existing Replit Git project.
---

When importing an upstream repository beneath an existing Replit Git root, do not assume its nested `.git` metadata will survive a workspace snapshot. Keep the authoritative upstream clone and branch in a separately managed workspace directory, then verify the exact commit and branch after snapshots.

**Why:** Replit's outer repository can flatten the imported files into its own tree while dropping the nested repository metadata.

**How to apply:** Avoid switching or replacing the user's root project branch just to preserve an upstream baseline; use an isolated clone when the outer repository already contains user work.
