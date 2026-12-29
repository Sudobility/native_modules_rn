/**
 * `@sudobility/native_modules_rn`: the fleet's own React Native native
 * modules, split out of `@sudobility/building_blocks_rn` (plan `ui.md`,
 * decisions 2 and 12) so that package can ship source.
 *
 * - `DeviceLayoutModule` (iOS): interface orientation and size classes.
 * - `WebAuthModule` (macOS, Windows): browser sign-in, PKCE helpers.
 * - `InAppReviewModule` (macOS): StoreKit review prompt.
 * - `RNSForceCompactTabBar` (iOS): keeps react-native-screens' tab bar at the
 *   bottom on iPad. No JS; linking the pod is enough.
 *
 * Apps depend on this package directly, so autolinking finds the pod.
 */
export {
  DEVICE_LAYOUT_EVENT,
  initialNativeDeviceLayout,
  subscribeNativeDeviceLayout,
} from './DeviceLayout';
export type { NativeDeviceLayout } from './DeviceLayout';
export {
  isNativeDesktopReviewAvailable,
  requestNativeDesktopReview,
} from './InAppReview';
export {
  WebAuth,
  authenticate,
  generateCodeVerifier,
  sha256Base64Url,
} from './WebAuth';
