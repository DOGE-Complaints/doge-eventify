const path = require('path');

module.exports = (nextConfig = {}) => {
  return Object.assign({}, nextConfig, {
    webpack(config, options) {
      if (!options.defaultLoaders) {
        throw new Error(
          'This plugin is not compatible with Next.js versions below 5.0.0 https://err.sh/next-plugins/upgrade',
        );
      }

      config.module.rules.push({
        test: /\.svg$/,
        include: [path.resolve('src/icons')],
        use: [
          {
            loader: 'svg-sprite-loader',
            options: {
              symbolId: 'evticon-[name]',
            },
          },
          'svg-fill-loader',
          {
            loader: 'svgo-loader',
            options: {
              plugins: [
                { removeTitle: true },
                { removeComments: true },
                { cleanupAttrs: true },
                { removeDesc: true },
                { removeUselessDefs: true },
                { collapseGroups: true },
                { removeScriptElement: true },
              ],
            },
          },
        ],
      });

      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options);
      }

      return config;
    },
  });
};
