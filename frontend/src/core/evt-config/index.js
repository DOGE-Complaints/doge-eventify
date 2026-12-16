/* eslint-disable no-console, no-underscore-dangle */
import getConfig from 'next/config';

import urlJoin from 'utils/urlJoin';
import localStorageAvailable from 'utils/localStorageAvailable';
import defineReadOnlyProp from 'utils/defineReadOnlyProp';

import logger, { LogLevelEnum } from 'core/logger';

import NodeEnvEnum from './nodeEnvEnum';
import StageEnum from './stageEnum';

export const stageOriginMap = {
  [StageEnum.DEV.symbol]: 'https://dev.eventifyapp.com',
  [StageEnum.UAT.symbol]: 'https://uat.eventifyapp.com',
  [StageEnum.PROD.symbol]: 'https://evt.life',
};

/**
 * NODE_ENV wrapper
 */
const NodeEnv = function NodeEnv(NODE_ENV = NodeEnvEnum.PROD.name) {
  const enumValue = NodeEnvEnum.of(NODE_ENV);

  defineReadOnlyProp(this, 'raw', NODE_ENV);
  defineReadOnlyProp(this, 'enumValue', enumValue);
  defineReadOnlyProp(this, 'isDev', enumValue === NodeEnvEnum.DEV);
  defineReadOnlyProp(this, 'isTest', enumValue === NodeEnvEnum.TEST);
  defineReadOnlyProp(this, 'isProd', enumValue === NodeEnvEnum.PROD);
};

NodeEnv.prototype.toString = function toString() {
  return this.raw;
};

/**
 * Stage
 */
const Stage = function EvtStage(
  STAGE = StageEnum.PROD.name,
  PUBLIC_PATH = '/',
) {
  const enumValue = StageEnum.of(STAGE);
  // Revival: SITE_ORIGIN (build-time) overrides the historical stage domains
  const origin = process.env.SITE_ORIGIN || stageOriginMap[enumValue.symbol];

  defineReadOnlyProp(this, 'raw', STAGE);
  defineReadOnlyProp(this, 'enumValue', enumValue);
  defineReadOnlyProp(this, 'isDev', enumValue === StageEnum.DEV);
  defineReadOnlyProp(this, 'isUat', enumValue === StageEnum.UAT);
  defineReadOnlyProp(this, 'isProd', enumValue === StageEnum.PROD);

  defineReadOnlyProp(this, 'basename', PUBLIC_PATH);
  defineReadOnlyProp(this, 'origin', origin);
  defineReadOnlyProp(this, 'apiRootUrl', `${origin}/api`);
  defineReadOnlyProp(this, 'mediaRootUrl', `${origin}/media`);
};

Stage.prototype.makeFullApiUrl = function makeFullApiUrl(path = '') {
  return urlJoin(this.apiRootUrl, path);
};

Stage.prototype.makeFullMediaUrl = function makeFullApiUrl(path = '') {
  return urlJoin(this.mediaRootUrl, path);
};

Stage.prototype.toString = function toString() {
  return this.raw;
};

/**
 * Main class
 */
const INITIALIZED = Symbol('Config initialized');

class EvtConfig {
  constructor() {
    // new.target would be better than this.constructor,
    // but isn’t supported by Babel
    if ({}.hasOwnProperty.call(this.constructor, INITIALIZED)) {
      throw new Error('EvtConfig class can’t be instantiated');
    }
  }

  static init(source) {
    if (this[INITIALIZED]) {
      logger.warn(
        'EvtConfig already initialized, reinitialization will be ignored',
      );
      return this;
    }

    const sourceCopy = Object.assign({}, source);
    if (sourceCopy.NODE_ENV === 'development') {
      sourceCopy.NODE_ENV = 'dev';
    }
    EvtConfig.rawEnv = Object.freeze(sourceCopy);

    const defineThisReadOnlyProp = (...args) =>
      defineReadOnlyProp(this, ...args);

    // Env
    defineThisReadOnlyProp('env', new NodeEnv(this.rawEnv.NODE_ENV));

    // Stage
    defineThisReadOnlyProp(
      'stage',
      new Stage(this.rawEnv.STAGE, this.rawEnv.PUBLIC_PATH),
    );

    // Facebook keys
    defineThisReadOnlyProp('facebook', {
      oauthAppId: this.rawEnv.FACEBOOK_APP_ID,
      calendarAppId: this.rawEnv.FACEBOOK_CALENDAR_APP_ID,
    });

    // Google keys
    defineThisReadOnlyProp('google', {
      oauthClientId: this.rawEnv.GOOGLE_CLIENT_ID,
      apiKey: this.rawEnv.GOOGLE_API_KEY, // Maps, places, etc
      trackingId: this.rawEnv.GA_TRACKING_ID, // Analytics
    });

    defineThisReadOnlyProp('yandex', {
      apiKey: this.rawEnv.YANDEX_API_KEY,
    });

    // Emailjs
    defineThisReadOnlyProp('emailjs', {
      user: this.rawEnv.EMAILJS_USER,
      scriptSrc: this.rawEnv.EMAILJS_SCRIPT_SRC,
    });

    // serverRuntimeConfig and publicRuntimeConfig
    const { serverRuntimeConfig, publicRuntimeConfig } = getConfig();

    defineThisReadOnlyProp('serverRuntimeConfig', serverRuntimeConfig);
    defineThisReadOnlyProp('intl', publicRuntimeConfig.intl);
    defineThisReadOnlyProp('theme', publicRuntimeConfig.theme);
    defineThisReadOnlyProp('assetPrefix', publicRuntimeConfig.assetPrefix);

    // Logger
    let loglevel = LogLevelEnum.WARN;

    if (LogLevelEnum.has(this.rawEnv.LOGLEVEL)) {
      loglevel = LogLevelEnum.of(this.rawEnv.LOGLEVEL);
    }

    if (localStorageAvailable()) {
      const savedLoglevel = localStorage.getItem('loglevel');
      if (LogLevelEnum.has(savedLoglevel)) {
        loglevel = savedLoglevel;
      }
    }

    logger.setLevel(loglevel);

    this[INITIALIZED] = true;
    return this;
  }

  static addAssetPrefix(path = '') {
    // If the URL starts with http, we assume it's an
    if (/^https?:\/\//.test(path)) {
      return path;
    }

    const pathWithoutSlash = path.replace(/^\//, '');
    return `${EvtConfig.assetPrefix}/${pathWithoutSlash}`;
  }

  static get loglevel() {
    return logger.level.name;
  }

  static set loglevel(value) {
    this.setLoglevel(value);
  }

  static setLoglevel(level) {
    try {
      logger.setLevel(level);
    } catch (e) {
      logger.error(e);
    }

    if (localStorageAvailable()) {
      localStorage.setItem('loglevel', logger.level.name);
    }
  }

  static toString() {
    return EvtConfig.name;
  }

  static exposeLoglevelSetterToWindow() {
    if (process.browser) {
      window.__EVT__ = window.__EVT__ || {};
      window.__EVT__.setLogLevel = function setLogLevel(level) {
        EvtConfig.setLoglevel(level);
      };
    }
  }
}

EvtConfig.init(process.env);
EvtConfig.exposeLoglevelSetterToWindow();

export default EvtConfig;
