const fs = require('fs');
const path = require('path');
const {withDangerousMod} = require('expo/config-plugins');

/**
 * Adds release signing configuration that reads from env vars after prebuild.
 * Uses a Gradle file that applies signing config during the android block evaluation.
 */
module.exports = function withAndroidSigning(config) {
  return withDangerousMod(config, [
    'android',
    async cfg => {
      const projectRoot = cfg.modRequest.projectRoot;
      const appDir = path.join(projectRoot, 'android', 'app');
      const buildGradle = path.join(appDir, 'build.gradle');
      const signingGradle = path.join(appDir, 'with-signing.gradle');

      // Create signing gradle that extends signingConfigs during android block
      const signingContent = `// Auto-applied by with-android-signing config plugin
android {
    signingConfigs {
        release {
            def envStoreFile = System.getenv('MYAPP_UPLOAD_STORE_FILE')
            def envStorePassword = System.getenv('MYAPP_UPLOAD_STORE_PASSWORD')
            def envKeyAlias = System.getenv('MYAPP_UPLOAD_KEY_ALIAS')
            def envKeyPassword = System.getenv('MYAPP_UPLOAD_KEY_PASSWORD')

            def suppliedSigningValues = [envStoreFile, envStorePassword, envKeyAlias, envKeyPassword].count { it }
            if (suppliedSigningValues > 0 && suppliedSigningValues < 4) {
                throw new GradleException('Custom release signing is incomplete; provide all four MYAPP_UPLOAD_* values.')
            }

            if (envStoreFile && envStorePassword && envKeyAlias && envKeyPassword) {
                def keystoreFile = file(envStoreFile)

                if (keystoreFile.exists()) {
                    storeFile keystoreFile
                    storePassword envStorePassword
                    keyAlias envKeyAlias
                    keyPassword envKeyPassword
                    println "Custom release signing configuration is available."
                } else {
                    throw new GradleException('Custom release keystore file does not exist.')
                }
            } else {
                println "No repository keystore will be used; keep the Expo-managed release signing configuration."
            }
        }
    }
}

// Refuse a debug-signed APK instead of treating the debug key as a release key.
afterEvaluate {
    def releaseSigningConfig = android.buildTypes.release.signingConfig
    if (!releaseSigningConfig || releaseSigningConfig.name == 'debug') {
        throw new GradleException('Refusing to produce a 9Wolf release APK with the debug signing key.')
    }
    def debugStoreFile = android.signingConfigs.debug?.storeFile
    def releaseStoreFile = releaseSigningConfig.storeFile
    if (debugStoreFile && releaseStoreFile &&
        debugStoreFile.canonicalPath == releaseStoreFile.canonicalPath) {
        throw new GradleException('Refusing to produce a 9Wolf release APK with the debug keystore.')
    }
    if (!releaseStoreFile || !releaseStoreFile.exists()) {
        throw new GradleException('Release signing is not configured. Preserve the existing Expo-managed Android key.')
    }
    println "Release signing is configured with a non-debug keystore. Compare its certificate fingerprint before sharing the APK."
}
`;
      fs.writeFileSync(signingGradle, signingContent, 'utf8');

      // Idempotently add apply from with-signing.gradle
      let gradleText = fs.readFileSync(buildGradle, 'utf8');
      if (!gradleText.includes("apply from: 'with-signing.gradle'")) {
        // Find the last apply from line and add our line after it
        const applyFromLines = gradleText.match(/apply from: '[^']+'/g);
        if (applyFromLines && applyFromLines.length > 0) {
          const lastApplyFrom = applyFromLines[applyFromLines.length - 1];
          gradleText = gradleText.replace(
            lastApplyFrom,
            `${lastApplyFrom}\napply from: 'with-signing.gradle'`,
          );
        } else {
          // If no apply from lines found, add after React plugin
          gradleText = gradleText.replace(
            /apply plugin: "com\.facebook\.react"/,
            `apply plugin: "com.facebook.react"\napply from: 'with-signing.gradle'`,
          );
        }
        fs.writeFileSync(buildGradle, gradleText, 'utf8');
      }

      // Fix release buildType to use signingConfigs.release instead of debug
      gradleText = fs.readFileSync(buildGradle, 'utf8');
      gradleText = gradleText.replace(
        /release\s*\{[^}]*signingConfig\s+signingConfigs\.debug/,
        match =>
          match.replace('signingConfigs.debug', 'signingConfigs.release'),
      );
      fs.writeFileSync(buildGradle, gradleText, 'utf8');

      return cfg;
    },
  ]);
};
