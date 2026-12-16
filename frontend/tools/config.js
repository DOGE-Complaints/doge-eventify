const colorJs = require('color-js');

const isDev = process.env.NODE_ENV !== 'production';

const colors = {
  green: {
    normal: { hex: '#169688' },
    light: { hex: '#3DBCB9' },
    dark: { hex: '#148A7D' },
    darken: { hex: '#127D72' },
    pale: { hex: '#DAEEEC' },
  },

  purple: {
    normal: { hex: '#BB6ADF' },
    dark: { hex: '#AC61CD' },
    darken: { hex: '#9C58BB' },
    pale: { hex: '#F4E7FA' },
  },

  orange: {
    normal: { hex: '#FF5722' },
    dark: {
      hex: colorJs('#FF5722')
        .darkenByAmount(0.08)
        .toCSS(),
    },
    darken: {
      hex: colorJs('#FF5722')
        .darkenByAmount(0.16)
        .toCSS(),
    },
    pale: { hex: '#FFE4DB' },
  },

  blue: {
    normal: { hex: '#4786FF' },
    dark: {
      hex: colorJs('#4786FF')
        .darkenByAmount(0.08)
        .toCSS(),
    },
    darken: {
      hex: colorJs('#4786FF')
        .darkenByAmount(0.16)
        .toCSS(),
    },
    pale: { hex: '#E1EBFF' },
  },

  pink: {
    normal: { hex: '#FA607E' },
    dark: {
      hex: colorJs('#FA607E')
        .darkenByAmount(0.08)
        .toCSS(),
    },
    darken: {
      hex: colorJs('#FA607E')
        .darkenByAmount(0.16)
        .toCSS(),
    },
    pale: { hex: '#FEE5EA' },
  },

  yellow: {
    normal: { hex: '#F9BC05' },
    dark: {
      hex: colorJs('#F9BC05')
        .darkenByAmount(0.08)
        .toCSS(),
    },
    darken: {
      hex: colorJs('#F9BC05')
        .darkenByAmount(0.16)
        .toCSS(),
    },
  },

  red: {
    normal: { hex: '#F44336' },
    dark: {
      hex: colorJs('#F44336')
        .darkenByAmount(0.08)
        .toCSS(),
    },
    darken: {
      hex: colorJs('#F44336')
        .darkenByAmount(0.16)
        .toCSS(),
    },
  },

  gray: {
    normal: { hex: '#AAA' },
    light: { hex: '#DCDBDB' },
    dark: { hex: '#484848' },
  },
};

module.exports = {
  // OAuth providers settings
  FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID || '',
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',

  // Google api key for maps, places, etc
  GOOGLE_API_KEY: process.env.GOOGLE_API_KEY || '',

  // Google Analytics tracking id
  GA_TRACKING_ID: process.env.GA_TRACKING_ID || '',

  YANDEX_API_KEY: process.env.YANDEX_API_KEY || '',

  LANDING_URL: 'https://about.evt.life',

  EMAILJS_USER: process.env.EMAILJS_USER || '',
  EMAILJS_SCRIPT_SRC: 'https://cdn.emailjs.com/dist/email.min.js',

  DISABLED_UI_LANGS: ['Spanish'],

  SHOW_NOTIFY_LINK: true,

  FACEBOOK_CALENDAR_APP_ID: '386492881787906',

  colors,
  color: (group, shade = 'normal', alpha = 1) => {
    if (!colors.hasOwnProperty(group) || !colors[group].hasOwnProperty(shade)) {
      return '#000';
    }

    if (alpha === 1) {
      return colors[group][shade].hex;
    }

    return colorJs(colors[group][shade].hex)
      .blend(alpha)
      .toCSS();
  },
};
