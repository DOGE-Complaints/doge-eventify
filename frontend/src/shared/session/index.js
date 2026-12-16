/* eslint-disable no-console */
const _ = require('lodash');

const cookieProvider = require('./cookieProvider');
const jsonItemCfg = require('./jsonItemCfg');

const validateProvider = provider => {
  if (!_.isObject(provider)) {
    throw new Error(
      `Session provider must be of type object, got: ${provider}`,
    );
  }

  ['set', 'get', 'remove'].forEach(method => {
    if (!_.isFunction(provider[method])) {
      throw new Error(
        `Session provider[${method}] must be of type function, got: ${
          provider[method]
        }`,
      );
    }
  });
};

const validateItemsCfg = cfg => {
  if (!_.isObject(cfg)) {
    throw new Error(`Session itemsCfg must be of type object, got: ${cfg}`);
  }

  if (_.isEmpty(cfg)) {
    throw new Error(`Session itemsCfg must be a non-empty object, got: ${cfg}`);
  }
};

class Session {
  static addKeyPrefix(key) {
    return `evt_usr_s_${key}`;
  }

  static makeItemsCfg(obj = {}) {
    if (!obj || !_.isObject(obj)) {
      throw new Error(
        `Session.makeItemsCfg argument must be of type object, got: ${obj}`,
      );
    }

    return _.mapValues(obj, (cfg, key) => {
      const cfgIsObject = _.isObject(cfg);
      const cfgIsEmpty = _.isEmpty(cfg);
      const hasFormatFn = cfgIsObject && _.isFunction(cfg.format);
      const hasParseFn = cfgIsObject && _.isFunction(cfg.parse);

      let format = _.identity;
      let parse = _.identity;
      if (cfgIsObject) {
        if (cfgIsEmpty) {
          format = jsonItemCfg.format;
          parse = jsonItemCfg.parse;
        } else {
          if (hasFormatFn) format = cfg.format;
          if (hasParseFn) parse = cfg.parse;
        }
      }

      return {
        storageKey: Session.addKeyPrefix(key),
        format,
        parse,
      };
    });
  }

  constructor(itemsCfg, provider = cookieProvider) {
    validateProvider(provider);
    validateItemsCfg(itemsCfg);

    this.provider = provider;

    /*
    * Make items configuration
    * {
    *   item1: {
    *     storageKey: ...,
    *     format: ...,
    *     parse: ...,
    *   },
    *   ...
    * }
    * */
    this.itemsCfg = Session.makeItemsCfg(itemsCfg);

    // Utility keys array
    this.availableKeys = Object.keys(this.itemsCfg);

    /*
    * Create methods for every item
    * Like: getToken, setToken, removeToken, etc.
    * */
    this.availableKeys.forEach(key => this.makeItemMethods(key));
  }

  set(key, value) {
    if (!this.availableKeys.includes(key)) {
      console.error(`Unexpected key '${key}' argument passed to Session.set`);

      return null;
    }

    const { storageKey, format } = this.itemsCfg[key];

    return this.provider.set(storageKey, format(value));
  }

  get(key, req) {
    if (!this.availableKeys.includes(key)) {
      console.error(`Unexpected key '${key}' argument passed to Session.get`);

      return null;
    }

    const { storageKey, parse } = this.itemsCfg[key];

    return parse(this.provider.get(storageKey, req));
  }

  remove(key) {
    if (!this.availableKeys.includes(key)) {
      console.error(
        `Unexpected key '${key}' argument passed to Session.remove`,
      );

      return null;
    }

    const { storageKey } = this.itemsCfg[key];

    return this.provider.remove(storageKey);
  }

  makeItemMethods(key) {
    if (!_.isString(key)) {
      throw new Error(
        `Session.makeItemMethods: argument must be of type string, got: ${key}`,
      );
    }

    if (!_.has(this.itemsCfg, key)) {
      throw new Error(
        `Session.makeItemMethods: passed item name ${key} not exist in itemCfg`,
      );
    }

    const setAlias = _.camelCase(`set ${key}`);
    const getAlias = _.camelCase(`get ${key}`);
    const removeAlias = _.camelCase(`remove ${key}`);

    if (
      _.some([
        _.has(this, setAlias),
        _.has(this, getAlias),
        _.has(this, removeAlias),
      ])
    ) {
      console.error(
        `Session.makeItemMethods: methods for '${key}' already exist`,
      );

      return;
    }

    this[setAlias] = _.partial(this.set, key);
    this[getAlias] = _.partial(this.get, key);
    this[removeAlias] = _.partial(this.remove, key);
  }

  all(req) {
    return _.mapValues(this.itemsCfg, (v, key) => this.get(key, req));
  }

  map(cb, req) {
    return _.map(this.all(req), cb);
  }
}

module.exports = new Session({
  token: {
    format: (input = '') => _.replace(input, 'Bearer ', ''),
    parse: (input = '') => {
      const validValue = _.isString(input) && _.size(input) > 0;
      return validValue ? `Bearer ${input}` : null;
    },
  },
  languages: {
    format: (input = []) => _.join(input, ','),
    parse: (input = '') => _.split(input, ',').filter(_.size),
  },
  interfaceLocale: 'interfaceLocale',
  uiFlags: {},
});
