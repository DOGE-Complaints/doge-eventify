const webpack = require('webpack');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const Mustache = require('mustache');

const buildTarget = process.env.BUILD_TARGET || 'prod';
const assetPrefix = process.env.ASSET_PREFIX || '';
const isProd = process.env.NODE_ENV === 'production';

module.exports = (nextConfig = {}) => {
  return Object.assign({}, nextConfig, {
    webpack(config, options) {
      if (!options.defaultLoaders) {
        throw new Error(
          'This plugin is not compatible with Next.js versions below 5.0.0 https://err.sh/next-plugins/upgrade',
        );
      }

      if (isProd) {
        let domain = 'evt.life';

        if (buildTarget === 'dev') {
          domain = 'dev.eventifyapp.com';
        } else if (buildTarget === 'uat') {
          domain = 'uat.eventifyapp.com';
        }

        config.plugins.push(
          new CopyWebpackPlugin([
            {
              from: 'src/translations',
              to: `${process.cwd()}/root-static/translations`,
              toType: 'dir',
            },
            {
              from: 'src/manifest.mustache',
              to: `${process.cwd()}/root-static/manifest.json`,
              toType: 'file',
              transform(content) {
                return Mustache.render(content.toString(), {
                  domain,
                  assetPrefix,
                });
              },
            },
          ]),
        );
      }

      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options);
      }

      return config;
    },
  });
};
