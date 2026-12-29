# native_modules_rn

> **Git policy — never auto-commit or auto-push.** Leave work in the working tree.
> Run `git commit`, `git push`, `gh pr create`, or `scripts/push_all.sh` **only when the
> user explicitly asks in that turn**. Approval for an earlier change does not carry
> forward. Stay on `main`; do not create feature branches.

`@sudobility/native_modules_rn`: the fleet's own React Native native modules,
split out of `@sudobility/building_blocks_rn` (plan
`~/projects/sudobility/plans/ui.md`, decisions 2 and 12) so that package can
ship source to Metro.

| Module | Platforms | Native | JS bridge |
| --- | --- | --- | --- |
| `DeviceLayoutModule` | iOS | `ios/DeviceLayoutModule.m` | `src/DeviceLayout.ts` |
| `WebAuthModule` | macOS, Windows | `macos/WebAuthModule.m`, `windows/WebAuthModule.cpp` | `src/WebAuth.ts` |
| `InAppReviewModule` | macOS | `macos/InAppReviewModule.m` | `src/InAppReview.ts` |
| `RNSForceCompactTabBar` | iOS | `ios/RNSForceCompactTabBar.m` | none (`+load`) |

## Commands

- `bun run verify` — format, typecheck, lint, tests, build.

## Rules

- **Compiled package** (`dist`), unlike `building_blocks_rn`: nothing here
  authors Tailwind classes.
- **Apps depend on it directly**, or autolinking does not link the pod.
  iOS/macOS: `pod install` after adding it. Windows apps compile
  `windows/*.cpp` in their own `.vcxproj` (property
  `NativeModulesRNWindowsDir`) and register with `AddAttributedModules`.
- **The podspec is named after the folder** (`native_modules_rn.podspec`):
  autolinking ignores `podspecPath` and takes `<folder>.podspec`.
- **Native module names are API.** The JS bridges look them up by name in
  `NativeModules`; `src/packaging.test.ts` checks each one is registered.
- The bridges read `NativeModules` at import and degrade off their platforms
  (null / false / a thrown "not implemented"), never crash at import.
