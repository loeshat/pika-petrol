const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Block better-sqlite3 from being bundled (dev/test only, not compatible with Metro)
config.resolver.blockList = /node_modules[\\/]better-sqlite3[\\/].*/;

// expo-sqlite on web ships wa-sqlite as a .wasm asset (loaded by its worker)
config.resolver.assetExts.push('wasm');

// zustand's ESM build guards devtools with `import.meta.env`, which Metro emits
// into a classic script and the browser refuses to parse. Its CJS build is
// identical minus that guard, so resolve zustand through it.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'zustand' || moduleName.startsWith('zustand/')) {
    return context.resolveRequest(
      { ...context, unstable_conditionNames: ['react-native', 'require', 'default'] },
      moduleName,
      platform,
    );
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: './global.css' });
