const { readFileSync } = require('fs');
const { basename } = require('path');
const glob = require('glob');
const accepts = require('accepts');
const _ = require('lodash');

const dev = process.env.NODE_ENV !== 'production';

// Get the supported languages by looking for translations in the `lang/` dir.
const languages = glob
  .sync('src/translations/*.json')
  .map(f => basename(f, '.json'));

/**
 * We need to expose React Intl's locale data on the request for the user's
 * locale. This function will also cache the scripts by lang in memory.
 */
const localeDataCache = new Map();
const getLocaleDataScript = locale => {
  const lang = locale.split('-')[0];
  if (!localeDataCache.has(lang)) {
    const localeDataFile = require.resolve(`react-intl/locale-data/${lang}`);
    const localeDataScript = readFileSync(localeDataFile, 'utf8');
    localeDataCache.set(lang, localeDataScript);
  }
  return localeDataCache.get(lang);
};

/**
 * We need to load and expose the translations on the request for the user's
 * locale. These will only be used in production, in dev the `defaultMessage` in
 * each message description in the source code will be used.
 */
const getMessages = locale => {
  return require(`../src/translations/${locale}.json`);
};

/**
 * Derive final value from request.
 * Priorities:
 * - query param
 * - api user data
 * - session
 * - request headers
 * - default locale (en)
 */
const isValidLocale = locale => _.every([
  _.isString(locale),
  _.size(locale) > 0,
  _.includes(languages, locale),
]);
const getLocaleFromRequest = req => {
  const { session, user } = req;
  const accept = accepts(req);

  const locales = _.filter(
    [
      req.query.lang,
      _.get(user, 'interfaceLocale'),
      _.get(session, 'interfaceLocale'),
      accept.language(languages),
      'en',
    ],
    isValidLocale,
  );

  return _.first(locales);
};

module.exports = {
  languages,
  getLocaleDataScript,
  getMessages,
  getLocaleFromRequest,
};
