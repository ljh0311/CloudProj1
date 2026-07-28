# Dev log

## 2026-07-28 — Fix sharp / libvips Dependabot alert (GHSA-f88m-g3jw-g9cj)

**Progress**
- Completed: Forced patched `sharp@0.35.3` (libvips 8.18.3) via npm `overrides` so the transitive Next.js dependency no longer resolves to vulnerable `<0.35.0`.
- Remaining: Unrelated local WIP (auth/password-reset, scripts, SECURITY.md) left uncommitted on `main`.

**Implementation**
- Behavior: Image-optimization native stack upgrades with Next still on `sharp ^0.34.x`; override pins `0.35.3` until Next declares a patched range.
- Key paths: `package.json` (`overrides.sharp`), `package-lock.json`
- Config/env: none

**Verification**
- `npm ls sharp` → `sharp@0.35.3 overridden`
- `node -e "console.log(require('sharp').versions)"` → `sharp: 0.35.3`, `vips: 8.18.3`
- `npm audit` → no GHSA-f88m / sharp libvips CVEs
