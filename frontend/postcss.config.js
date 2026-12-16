const color = require('./tools/config').color;

const dev = process.env.NODE_ENV !== 'production';

let plugins = {
  'postcss-partial-import': {
    extension: '.scss',
  },
  'postcss-functions': {
    functions: { evtcolor: color },
  },
  'postcss-advanced-variables': {
    disable: '@import',
    unresolved: 'warn',
  },
  'postcss-nested-ancestors': {},
  'postcss-nested': {},
  'postcss-custom-media': {
    extensions: {
      '--xs-max': 'screen and (max-width: 767px)',
      '--sm': 'screen and (min-width: 768px)',
      '--sm-max': 'screen and (max-width: 991px)',
      '--md': 'screen and (min-width: 992px)',
      '--md-max': 'screen and (max-width: 1199px)',
      '--lg': 'screen and (min-width: 1200px)',

      '--landscape': '(orientation: landscape)',
      '--portrait': '(orientation: portrait)',
      '--print': 'only print',
    },
  },
  'postcss-hexrgba': {},
  'postcss-color-function': {},
  'postcss-cssnext': {
    browsers: dev
      ? ['last 2 Chrome versions']
      : ['> 5%', 'last 2 version', 'ie >= 11', 'ios >= 8', 'android >= 4.4'],
  },
  'css-mqpacker': {
    sort: true,
  },
  'postcss-will-change': {},
  'postcss-easings': {},
};

module.exports = {
  parser: 'postcss-scss',
  plugins,
};
