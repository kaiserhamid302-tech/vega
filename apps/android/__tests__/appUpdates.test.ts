import {
  getNinewolfReleaseApiUrl,
  isNewerVersion,
  selectNinewolfApkAsset,
} from '../src/lib/appUpdates';

describe('9Wolf app update metadata', () => {
  it('does not produce a release URL without a configured 9Wolf feed', () => {
    expect(getNinewolfReleaseApiUrl(undefined)).toBeNull();
    expect(getNinewolfReleaseApiUrl('')).toBeNull();
    expect(getNinewolfReleaseApiUrl('vega-org/vega-app')).toBeNull();
  });

  it('uses only the configured GitHub repository for release metadata', () => {
    expect(getNinewolfReleaseApiUrl('ninewolfs-team/9wolf')).toBe(
      'https://api.github.com/repos/ninewolfs-team/9wolf/releases/latest',
    );
    expect(getNinewolfReleaseApiUrl('https://github.com/some/repo')).toBeNull();
  });

  it('selects only a matching platform or universal APK from that repository', () => {
    const assets = [
      {
        name: '9wolf-tv.apk',
        browser_download_url:
          'https://github.com/ninewolfs-team/9wolf/releases/download/v5.3.3/9wolf-tv.apk',
      },
      {
        name: '9wolf-mobile.apk',
        browser_download_url:
          'https://github.com/ninewolfs-team/9wolf/releases/download/v5.3.3/9wolf-mobile.apk',
      },
      {
        name: 'unrelated.apk',
        browser_download_url:
          'https://github.com/another-owner/other-app/releases/download/v1/unrelated.apk',
      },
      {
        name: 'other-package.apk',
        browser_download_url: 'https://downloads.example.com/other-package.apk',
      },
    ];

    expect(
      selectNinewolfApkAsset(assets, 'ninewolfs-team/9wolf', false)?.name,
    ).toBe('9wolf-mobile.apk');
    expect(
      selectNinewolfApkAsset(assets, 'ninewolfs-team/9wolf', true)?.name,
    ).toBe('9wolf-tv.apk');
    expect(
      selectNinewolfApkAsset(
        [assets[2], assets[3]],
        'ninewolfs-team/9wolf',
        false,
      ),
    ).toBeNull();
  });

  it('uses a universal APK only when the platform-specific build is absent', () => {
    const assets = [
      {
        name: '9wolf-universal.apk',
        browser_download_url:
          'https://github.com/ninewolfs-team/9wolf/releases/download/v5.3.3/9wolf-universal.apk',
      },
    ];
    expect(
      selectNinewolfApkAsset(assets, 'ninewolfs-team/9wolf', false)?.name,
    ).toBe('9wolf-universal.apk');
  });

  it('compares three-part versions and rejects malformed versions', () => {
    expect(isNewerVersion('5.3.2', 'v5.3.3')).toBe(true);
    expect(isNewerVersion('5.3.2', '5.3.2')).toBe(false);
    expect(isNewerVersion('5.3.2', '5.2.99')).toBe(false);
    expect(isNewerVersion('5.3', '5.3.3')).toBe(false);
  });
});
