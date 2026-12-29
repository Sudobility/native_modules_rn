import { beforeEach, describe, expect, it, vi } from 'vitest';

// The JS bridges against a mocked react-native: each answers from its native
// module on its platforms and degrades elsewhere, as building_blocks_rn's
// callers expect.

const platform = { OS: 'ios' as string };
const modules: Record<string, unknown> = {};

vi.mock('react-native', () => ({
  Platform: platform,
  NativeModules: modules,
  NativeEventEmitter: class {
    addListener() {
      return { remove: () => undefined };
    }
  },
}));

beforeEach(() => {
  for (const key of Object.keys(modules)) delete modules[key];
  // The bridges read NativeModules once, at import, as in an app.
  vi.resetModules();
});

describe('WebAuth', () => {
  it('calls the module on macOS and Windows', async () => {
    modules.WebAuthModule = {
      authenticate: vi.fn(async () => 'callback://ok'),
    };
    const { authenticate } = await import('./WebAuth');
    for (const os of ['macos', 'windows']) {
      platform.OS = os;
      await expect(authenticate('https://x', 'callback')).resolves.toBe(
        'callback://ok'
      );
    }
  });

  it('throws elsewhere', async () => {
    const { authenticate } = await import('./WebAuth');
    platform.OS = 'ios';
    await expect(authenticate('https://x', 'cb')).rejects.toThrow(/ios/);
  });
});

describe('InAppReview', () => {
  it('is unavailable off macOS or without the module', async () => {
    platform.OS = 'macos';
    const without = await import('./InAppReview');
    await expect(without.isNativeDesktopReviewAvailable()).resolves.toBe(false);

    vi.resetModules();
    modules.InAppReviewModule = { isAvailable: async () => true };
    const withModule = await import('./InAppReview');
    await expect(withModule.isNativeDesktopReviewAvailable()).resolves.toBe(
      true
    );
    platform.OS = 'windows';
    await expect(withModule.isNativeDesktopReviewAvailable()).resolves.toBe(
      false
    );
  });
});

describe('DeviceLayout', () => {
  it('reads the constants on iOS', async () => {
    const { initialNativeDeviceLayout } = await import('./DeviceLayout');
    platform.OS = 'ios';
    modules.DeviceLayoutModule = {
      getConstants: () => ({
        interfaceOrientation: 3,
        horizontalSizeClass: 2,
        verticalSizeClass: 1,
      }),
    };
    expect(initialNativeDeviceLayout()).toEqual({
      interfaceOrientation: 3,
      horizontalSizeClass: 2,
      verticalSizeClass: 1,
    });
  });

  it('is null off iOS', async () => {
    const { initialNativeDeviceLayout, subscribeNativeDeviceLayout } =
      await import('./DeviceLayout');
    platform.OS = 'android';
    expect(initialNativeDeviceLayout()).toBeNull();
    expect(typeof subscribeNativeDeviceLayout(() => undefined)).toBe(
      'function'
    );
  });
});
