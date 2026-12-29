import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// What autolinking and the apps' Windows projects rely on. None of it runs
// in a unit test otherwise: a renamed podspec or module only shows up as a
// missing native module in a built app.

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p: string[]) => readFileSync(join(root, ...p), 'utf8');
const pkg = JSON.parse(read('package.json')) as {
  name: string;
  files: string[];
};

describe('packaging', () => {
  it('names the podspec after the package folder', () => {
    // Autolinking takes `<folder>.podspec`, not react-native.config's path.
    const folder = pkg.name.split('/')[1] as string;
    expect(existsSync(join(root, `${folder}.podspec`))).toBe(true);
    expect(read(`${folder}.podspec`)).toContain(`s.name         = '${folder}'`);
  });

  it('points autolinking at the podspec on iOS and macOS only', () => {
    const require = createRequire(import.meta.url);
    const config = require(join(root, 'react-native.config.cjs')) as {
      dependency: {
        platforms: Record<string, { podspecPath?: string } | null>;
      };
    };
    const { ios, macos, android, windows } = config.dependency.platforms;
    for (const platform of [ios, macos]) {
      expect(platform?.podspecPath).toBeDefined();
      expect(existsSync(platform?.podspecPath as string)).toBe(true);
    }
    expect(android).toBeNull();
    // Windows apps compile windows/*.cpp in their own project.
    expect(windows).toBeNull();
  });

  it('publishes every native source folder', () => {
    for (const dir of ['ios', 'macos', 'windows']) {
      expect(pkg.files).toContain(dir);
      expect(readdirSync(join(root, dir)).length).toBeGreaterThan(0);
    }
  });

  it('registers each module under the name its bridge looks up', () => {
    const native = [
      ...['ios', 'macos'].flatMap(dir =>
        readdirSync(join(root, dir))
          .filter(f => f.endsWith('.m') || f.endsWith('.mm'))
          .map(f => read(dir, f))
      ),
      ...readdirSync(join(root, 'windows'))
        .filter(f => f.endsWith('.h') || f.endsWith('.cpp'))
        .map(f => read('windows', f)),
    ].join('\n');
    for (const name of [
      'DeviceLayoutModule',
      'WebAuthModule',
      'InAppReviewModule',
    ]) {
      const bridge = readdirSync(join(root, 'src'))
        .filter(f => f.endsWith('.ts') && !f.endsWith('.test.ts'))
        .map(f => read('src', f))
        .join('\n');
      expect(bridge, name).toContain(name);
      expect(native, name).toMatch(
        new RegExp(`(@implementation ${name}|REACT_MODULE\\(${name})`)
      );
    }
  });
});
