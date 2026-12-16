/* eslint-disable no-console, no-underscore-dangle */

import _isString from 'lodash/isString';

import LogLevelEnum from './logLevelEnum';

const commonPrefixStyle =
  'font-family: Helvetica, Arial, sans-serif; font-size: 13px; line-height: 32px;';
const levelPrefixStyles = {
  [LogLevelEnum.ERROR.name]: ['color: red'],

  [LogLevelEnum.WARN.name]: ['color: white', 'background-color: orange'],

  [LogLevelEnum.INFO.name]: ['color: blue'],

  [LogLevelEnum.DEBUG.name]: ['color: white', 'background-color: black'],
};

const levelPrefixes = LogLevelEnum.enumValues.reduce(
  (acc, { name, prefix }) => {
    const styles = [...commonPrefixStyle, ...levelPrefixStyles[name]].join(';');

    return {
      ...acc,
      [name]: {
        prefix: `%c ${prefix}`,
        styles,
      },
    };
  },
  {},
);

const getLevelPrefix = level => levelPrefixes[level.name];

export class Logger {
  constructor(loglevel = LogLevelEnum.WARN) {
    Object.keys(console).forEach(method => {
      this[method] = console[method];
    });

    this.level = loglevel;
    this.skip = [];
  }

  setLevel = level => {
    if (_isString(level) && LogLevelEnum.has(level)) {
      this.level = LogLevelEnum.of(level);
    } else if (level instanceof LogLevelEnum) {
      this.level = level;
    } else {
      throw new TypeError(
        `Unexpected loglevel '${level}'. \n\nNow: ${
          this.level.name
        }. Available: DEBUG, INFO, WARN, ERROR\n`,
      );
    }

    // this.info(`Loglevel changed to ${this.level.name}`);

    return this.level;
  };

  _log(level, ...args) {
    if (!this.level || level.ordinal > this.level.ordinal) return;

    const { prefix, style } = getLevelPrefix(level);
    this[level.method](prefix, ...args, style);
  }

  error(...args) {
    this._log(LogLevelEnum.ERROR, ...args);
  }

  warn(...args) {
    this._log(LogLevelEnum.WARN, ...args);
  }

  info(...args) {
    this._log(LogLevelEnum.INFO, ...args);
  }

  debug(...args) {
    this._log(LogLevelEnum.DEBUG, ...args);
  }
}

const logger = new Logger(LogLevelEnum.DEBUG);

export { LogLevelEnum };
export default logger;
