const { colors, color } = require('./config');

module.exports = () => {
  return {
    // Will only be available on the server side
    server: {},
    // Will be available on both server and client
    public: {
      intl: {
        defaultLocale: 'en',
      },
      theme: {
        colors,
      },
      assetPrefix: process.env.ASSET_PREFIX || '',
    },
  };
}
