# @sudobility/native_modules_rn

The Sudobility fleet's React Native native modules.

- **Device layout** (iOS): interface orientation and size classes, with a
  change event (`initialNativeDeviceLayout`, `subscribeNativeDeviceLayout`).
- **Web auth** (macOS, Windows): browser sign-in and PKCE helpers
  (`WebAuth.authenticate`, `generateCodeVerifier`, `sha256Base64Url`).
- **In-app review** (macOS): StoreKit's review prompt
  (`isNativeDesktopReviewAvailable`, `requestNativeDesktopReview`).
- **Compact tab bar** (iOS): keeps react-native-screens' tab bar at the
  bottom on iPad; linking the pod is enough.

## Install

```sh
bun add @sudobility/native_modules_rn
cd ios && pod install    # and macos/
```

Windows: add to the app's `.vcxproj`

```xml
<PropertyGroup>
  <NativeModulesRNWindowsDir>$(MSBuildThisFileDirectory)..\..\node_modules\@sudobility\native_modules_rn\windows\</NativeModulesRNWindowsDir>
</PropertyGroup>
<ItemGroup>
  <ClInclude Include="$(NativeModulesRNWindowsDir)WebAuthModule.h" />
  <ClCompile Include="$(NativeModulesRNWindowsDir)WebAuthModule.cpp" />
</ItemGroup>
```

and register the module with `AddAttributedModules(packageBuilder, true)`.
