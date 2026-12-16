const path = require('path');
const withPlugins = require('next-compose-plugins');
const bundleAnalyzer = require('@zeit/next-bundle-analyzer');
const withOffline = require('next-offline');

const styles = require('./tools/nextjs-plugins/styles');
const definePlugin = require('./tools/nextjs-plugins/definePlugin');
const buildRootStatic = require('./tools/nextjs-plugins/buildRootStatic');
const imagesLoader = require('./tools/nextjs-plugins/imagesLoader');
const momentLocalesFix = require('./tools/nextjs-plugins/momentLocalesFix');
const svgReactLoader = require('./tools/nextjs-plugins/svgReactLoader');
const svgSpriteLoader = require('./tools/nextjs-plugins/svgSpriteLoader');

const getRuntimeConfig = require('./tools/getRuntimeConfig');

const dev = process.env.NODE_ENV !== 'production';
const BUNDLE_ANALYZE = process.env.BUNDLE_ANALYZE;
const runtimeConfig = getRuntimeConfig();

const nextConfig = {
  webpack: config => {
    const finalConfig = Object.assign({}, config);

    finalConfig.resolve.modules.push(path.resolve(__dirname, './src'));
    finalConfig.resolve.alias.shared = path.resolve(__dirname, './src/shared');
    finalConfig.resolve.alias.styles = path.resolve(__dirname, './src/styles');
    finalConfig.resolve.extensions.push('.scss');

    const originalEntry = finalConfig.entry;
    finalConfig.entry = async () => {
      const entries = await originalEntry();
      if (entries['main.js']) {
        entries['main.js'].unshift(path.resolve('./client-polyfills.js'));
      }

      return entries;
    };

    finalConfig.devtool = false;

    return finalConfig;
  },

  onDemandEntries: {
    // Make sure entries are not getting disposed.
    maxInactiveAge: 1000 * 60 * 60 * 24,
    // number of pages that should be kept simultaneously without being disposed
    pagesBufferLength: 8,
  },

  serverRuntimeConfig: runtimeConfig.server,
  publicRuntimeConfig: runtimeConfig.public,

  poweredByHeader: false,

  assetPrefix: process.env.ASSET_PREFIX || '',
};

const nextPlugins = [
  definePlugin,
  momentLocalesFix,
  [
    imagesLoader,
    {
      optimizeImagesExclude: [/\.react.svg$/, path.resolve('src/icons')],
    },
  ],
  svgReactLoader,
  svgSpriteLoader,
  [
    styles,
    {
      cssModules: true,
      cssLoaderOptions: {
        localIdentName: dev
          ? '[folder]_[name]__[local]-[hash:base64:4]'
          : '[hash:base64:7]',
      },
    },
  ],
  [buildRootStatic],
  [
    withOffline,
    {
      workboxOpts: {
        runtimeCaching: [
          {
            urlPattern: /\.(jpe?g|png|gif|svg)$/i,
            handler: 'cacheFirst',
            options: {
              cacheName: 'images',
              expiration: {
                maxEntries: 120,
                maxAgeSeconds: 30 * 24 * 60 * 60, // 30 Days
              },
            },
          },
          {
            urlPattern: /\.(js|css)$/i,
            handler: 'staleWhileRevalidate',
            options: {
              cacheName: 'static-resource',
            },
          },
          // {
          //   urlPattern: /https:\/\/fonts.(?:googleapis|gstatic).com\/(.*)/,
          //   handler: 'cacheFirst',
          //   options: {
          //     cacheName: 'googleapis',
          //     expiration: {
          //       maxEntries: 30,
          //     },
          //   },
          // },
          {
            urlPattern: /^\/\?src=homescreen/,
            handler: 'cacheFirst',
            options: {
              cacheName: 'homescreen',
              expiration: {
                maxEntries: 120,
                maxAgeSeconds: 24 * 60 * 60, // 1 Day
              },
            },
          },
          {
            urlPattern: /api\/(countries|cities|places|addresses|formats)/,
            handler: 'networkFirst',
            options: {
              cacheName: 'evtapi',
              networkTimeoutSeconds: 3,
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    },
  ],
  [
    bundleAnalyzer,
    {
      analyzeServer: ['server', 'both'].includes(BUNDLE_ANALYZE),
      analyzeBrowser: ['browser', 'both'].includes(BUNDLE_ANALYZE),
      bundleAnalyzerConfig: {
        server: {
          analyzerMode: 'static',
          reportFilename: '../../bundles/server.html',
        },
        browser: {
          analyzerMode: 'static',
          reportFilename: '../bundles/client.html',
        },
      },
    },
  ],
];

module.exports = withPlugins(nextPlugins, nextConfig);
