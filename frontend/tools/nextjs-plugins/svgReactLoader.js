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
        test: /\.react.svg$/,
        exclude: [/node_modules/, path.resolve('src/icons')],
        use: [
          {
            loader: 'svgo-loader',
            options: {
              plugins: [
                { removeTitle: true },
                { removeComments: true },
                { cleanupAttrs: true },
                { removeDesc: true },
                { removeUselessDefs: true },
                { removeEmptyAttrs: true },
                { convertColors: { shorthex: false } },
                { collapseGroups: true },
                { removeScriptElement: true },
              ],
            },
          },
          {
            loader: 'svg-react-loader',
            options: {
              query: {
                classIdPrefix: '[name]-[hash:8]__',
              },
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
