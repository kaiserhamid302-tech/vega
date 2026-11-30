import * as Application from 'expo-application';
import Constants from 'expo-constants';
import {NativeModules, Platform} from 'react-native';

type ApkMetadataNativeModule = {
  getPackageName(filePath: string): Promise<string | null>;
};

const EXPECTED_APPLICATION_ID = Constants.expoConfig?.android?.package;

export async function isNinewolfUpdateApk(filePath: string): Promise<boolean> {
  const apkMetadata = NativeModules.ApkMetadata as
    | ApkMetadataNativeModule
    | undefined;
  if (
    Platform.OS !== 'android' ||
    EXPECTED_APPLICATION_ID !== 'com.ninewolf.app' ||
    Application.applicationId !== EXPECTED_APPLICATION_ID ||
    !apkMetadata?.getPackageName
  ) {
    return false;
  }

  try {
    return (
      (await apkMetadata.getPackageName(filePath)) === EXPECTED_APPLICATION_ID
    );
  } catch (error) {
    console.warn('[update] Could not verify downloaded APK package:', error);
    return false;
  }
}
