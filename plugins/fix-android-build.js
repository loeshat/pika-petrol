/**
 * Expo config plugin that permanently fixes three Windows-specific Android build issues:
 *
 * 1. gradlew.bat — removes `-classpath ""` which fails on JDK 17 when CLASSPATH is empty
 * 2. local.properties — creates sdk.dir from ANDROID_HOME so --clean rebuilds work
 * 3. AndroidManifest.xml — adds `package` attribute so RN autolinking resolves the correct package name
 */

const { withDangerousMod, withAndroidManifest } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

function withGradlewFix(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const gradlewPath = path.join(config.modRequest.platformProjectRoot, 'gradlew.bat');
      if (!fs.existsSync(gradlewPath)) return config;

      let content = fs.readFileSync(gradlewPath, 'utf8');
      const patched = content.replace(
        /("-Dorg\.gradle\.appname=%APP_BASE_NAME%") -classpath "%CLASSPATH%" (-jar)/,
        '$1 $2',
      );

      if (patched !== content) {
        fs.writeFileSync(gradlewPath, patched, 'utf8');
        console.log('[fix-android-build] Patched gradlew.bat: removed -classpath ""');
      }

      return config;
    },
  ]);
}

function withLocalProperties(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      const androidHome =
        process.env.ANDROID_HOME ||
        path.join(
          process.env.LOCALAPPDATA || 'C:\\Users\\Leo\\AppData\\Local',
          'Android',
          'Sdk',
        );

      // Java properties format: backslashes doubled, colon after drive letter escaped
      const sdkPath = androidHome.replace(/\\/g, '\\\\').replace(/:/g, '\\:');
      const localPropertiesPath = path.join(
        config.modRequest.platformProjectRoot,
        'local.properties',
      );

      fs.writeFileSync(localPropertiesPath, `sdk.dir=${sdkPath}\n`, 'utf8');
      console.log(`[fix-android-build] Wrote local.properties (sdk.dir=${androidHome})`);

      return config;
    },
  ]);
}

function withManifestPackage(config) {
  return withAndroidManifest(config, async (config) => {
    const androidPackage = config.android?.package;
    if (androidPackage && config.modResults?.manifest?.$) {
      config.modResults.manifest.$['package'] = androidPackage;
    }
    return config;
  });
}

module.exports = function withFixAndroidBuild(config) {
  config = withGradlewFix(config);
  config = withLocalProperties(config);
  config = withManifestPackage(config);
  return config;
};
