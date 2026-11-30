import fs from 'node:fs';
import path from 'node:path';

const appRoot = path.resolve(__dirname, '..');

describe('Android release signing policy', () => {
  it('uses Expo-managed credentials for Android release profiles', () => {
    const eas = JSON.parse(
      fs.readFileSync(path.join(appRoot, 'eas.json'), 'utf8'),
    );

    expect(eas.build.preview.credentialsSource).toBe('remote');
    expect(eas.build.preview_tv.credentialsSource).toBe('remote');
    expect(eas.build.production.credentialsSource).toBe('remote');
    expect(eas.build.production_tv.credentialsSource).toBe('remote');
  });

  it('refuses the debug keystore and never copies a repository keystore', () => {
    const plugin = fs.readFileSync(
      path.join(appRoot, 'plugins/with-android-signing.js'),
      'utf8',
    );

    expect(plugin).toContain(
      'Refusing to produce a 9Wolf release APK with the debug signing key.',
    );
    expect(plugin).toContain(
      'Refusing to produce a 9Wolf release APK with the debug keystore.',
    );
    expect(plugin).not.toContain('vega-key.keystore');
    expect(plugin).not.toContain('using debug keystore');
  });
});
