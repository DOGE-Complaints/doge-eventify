const _ = require('lodash');
const countries = require('countries-list/dist/countries.min');
const geolite2 = require('geolite2');
const maxmind = require('maxmind');

const dev = process.env.NODE_ENV !== 'production';
let ipLookup;

function createDbInstance() {
  ipLookup = maxmind.openSync(geolite2.paths.city, {
    cache: {
      max: dev ? 10 : 1000, // Max items in cache, by default it's 6000
    },
  });
}

const defaultIpLookupFallback = {
  country: {
    code: 'RU',
    ...countries['RU'],
  },
  city: {
    names: {
      de: 'Sankt Petersburg',
      en: 'St Petersburg',
      es: 'San Petersburgo',
      fr: 'Saint-Pétersbourg',
      ja: 'サンクトペテルブルク',
      'pt-BR': 'São Petersburgo',
      ru: 'Санкт-Петербург',
      'zh-CN': '圣彼得堡',
    },
  },
  latlng: [60.0922, 30.2368],
  accuracyRadius: 30,
  timeZone: 'Europe/Moscow',
};

module.exports = (
  ipLookupFallback = defaultIpLookupFallback,
) => {
  createDbInstance();

  const getGeoData = ip => {
    // IPV6 addresses can include IPV4 addresses
    // So req.ip can be '::ffff:86.3.182.58'
    if (ip.includes('::ffff:')) {
      ip = ip.split(':').reverse()[0];
    }

    let geoData;
    let ipInfo = ipLookup.get(ip);

    if (ipInfo && ip !== '127.0.0.1') {
      const countryCode = _.get(ipInfo, 'country.iso_code');
      const countryDataExist = countryCode && _.has(countries, countryCode);
      const country = countryDataExist ? countries[countryCode] : {};

      geoData = {
        country: {
          ...country,
          code: countryCode,
        },
        city: {
          names: _.get(ipInfo, 'city.names'),
        },
        latlng: [
          _.get(ipInfo, 'location.latitude'),
          _.get(ipInfo, 'location.longitude'),
        ],
        accuracyRadius: _.get(ipInfo, 'location.accuracy_radius') || 30,
        timeZone: _.get(ipInfo, 'location.time_zone'),
      };
    } else {
      geoData = ipLookupFallback;
    }

    return geoData;
  };

  const middleware = function(req, res, next) {
    const xForwardedFor = (req.headers['x-forwarded-for'] || '').replace(
      /:\d+$/,
      '',
    );
    const ip = xForwardedFor || req.connection.remoteAddress;
    req.geoData = getGeoData(ip);
    next();
  };

  return {
    middleware,
    getGeoData,
  };
};
