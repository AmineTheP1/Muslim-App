const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite uses its bundled WASM binary on web. Treat it as a local asset
// so web builds never need to load SQLite code from a remote host.
config.resolver.assetExts.push('wasm');

module.exports = config;
