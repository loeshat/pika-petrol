const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Block better-sqlite3 from being bundled (dev/test only, not compatible with Metro)
config.resolver.blockList = /node_modules[\\/]better-sqlite3[\\/].*/;

module.exports = withNativeWind(config, { input: './global.css' });
