jest.mock('expo-application', () => ({
  __esModule: true,
  applicationId: 'com.ninewolf.app',
}));
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {expoConfig: {android: {package: 'com.ninewolf.app'}}},
}));

import {NativeModules, Platform} from 'react-native';
import * as Application from 'expo-application';
import {isNinewolfUpdateApk} from '../src/lib/updateApk';

describe('downloaded 9Wolf APK verification', () => {
  const originalPlatform = Platform.OS;
  const originalApplicationId = Application.applicationId;

  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: 'android',
    });
    Object.defineProperty(Application, 'applicationId', {
      configurable: true,
      value: 'com.ninewolf.app',
    });
  });

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: originalPlatform,
    });
    Object.defineProperty(Application, 'applicationId', {
      configurable: true,
      value: originalApplicationId,
    });
    delete NativeModules.ApkMetadata;
  });

  it('accepts an APK whose embedded application ID matches 9Wolf', async () => {
    Object.defineProperty(NativeModules, 'ApkMetadata', {
      configurable: true,
      value: {getPackageName: jest.fn(async () => 'com.ninewolf.app')},
    });
    await expect(isNinewolfUpdateApk('/cache/release.apk')).resolves.toBe(true);
  });

  it('rejects APKs for other applications', async () => {
    Object.defineProperty(NativeModules, 'ApkMetadata', {
      configurable: true,
      value: {getPackageName: jest.fn(async () => 'com.vega')},
    });
    await expect(isNinewolfUpdateApk('/cache/release.apk')).resolves.toBe(
      false,
    );
  });

  it('rejects verification when native metadata support is unavailable', async () => {
    delete NativeModules.ApkMetadata;
    await expect(isNinewolfUpdateApk('/cache/release.apk')).resolves.toBe(
      false,
    );
  });

  it('rejects APKs when native package metadata cannot be read', async () => {
    Object.defineProperty(NativeModules, 'ApkMetadata', {
      configurable: true,
      value: {
        getPackageName: jest.fn(async () => {
          throw new Error('metadata unavailable');
        }),
      },
    });
    await expect(isNinewolfUpdateApk('/cache/release.apk')).resolves.toBe(
      false,
    );
  });

  it('rejects a mismatched installed app identity', async () => {
    Object.defineProperty(Application, 'applicationId', {
      configurable: true,
      value: 'com.vega',
    });
    Object.defineProperty(NativeModules, 'ApkMetadata', {
      configurable: true,
      value: {getPackageName: jest.fn(async () => 'com.ninewolf.app')},
    });
    await expect(isNinewolfUpdateApk('/cache/release.apk')).resolves.toBe(
      false,
    );
  });
});
