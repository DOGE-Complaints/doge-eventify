const webpack = require('webpack');
const appCfg = require('../config');
const publicPath = process.env.PUBLIC_PATH || '/';

module.exports = (nextConfig = {}) => {
  return Object.assign({}, nextConfig, {
    webpack(config, options) {
      if (!options.defaultLoaders) {
        throw new Error(
          'This plugin is not compatible with Next.js versions below 5.0.0 https://err.sh/next-plugins/upgrade',
        );
      }

      config.plugins.push(
        new webpack.DefinePlugin({
          'process.env': {
            NODE_ENV: JSON.stringify(process.env.NODE_ENV),
            STAGE: JSON.stringify(process.env.BUILD_TARGET || 'dev'),
            LOG_LEVEL: JSON.stringify(process.env.LOG_LEVEL || 'WARN'),
            FACEBOOK_APP_ID: JSON.stringify(appCfg.FACEBOOK_APP_ID),
            FACEBOOK_CALENDAR_APP_ID: JSON.stringify(
              appCfg.FACEBOOK_CALENDAR_APP_ID,
            ),
            GA_TRACKING_ID: JSON.stringify(appCfg.GA_TRACKING_ID),
            GOOGLE_CLIENT_ID: JSON.stringify(appCfg.GOOGLE_CLIENT_ID),
            GOOGLE_API_KEY: JSON.stringify(appCfg.GOOGLE_API_KEY),
            YANDEX_API_KEY: JSON.stringify(appCfg.YANDEX_API_KEY),
            API_URL: JSON.stringify(process.env.API_URL),
            // Revival: public origin of this site (API is proxied at /api)
            SITE_ORIGIN: JSON.stringify(process.env.SITE_ORIGIN || ''),
            LANDING_URL: JSON.stringify(appCfg.LANDING_URL),
            EMAILJS_USER: JSON.stringify(appCfg.EMAILJS_USER),
            EMAILJS_SCRIPT_SRC: JSON.stringify(appCfg.EMAILJS_SCRIPT_SRC),
            DISABLED_UI_LANGS: JSON.stringify(appCfg.DISABLED_UI_LANGS),
            SHOW_NOTIFY_LINK: JSON.stringify(appCfg.SHOW_NOTIFY_LINK),
            PUBLIC_PATH: JSON.stringify(publicPath),
            ASSET_PREFIX: JSON.stringify(process.env.ASSET_PREFIX),
          },
        }),
      );

      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options);
      }

      return config;
    },
  });
};
