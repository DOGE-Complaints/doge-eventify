import { Enum } from 'enumify';
import _isString from 'lodash/isString';

class LogLevelEnum extends Enum {
  static of(name) {
    if (name instanceof LogLevelEnum) {
      return name;
    }

    return super.enumValueOf(name.toUpperCase());
  }

  static has(name) {
    if (!_isString(name)) return false;

    const lcName = name.toUpperCase();
    return LogLevelEnum.enumValues.some(e => e.name === lcName);
  }
}

LogLevelEnum.initEnum({
  ERROR: {
    method: 'error',
    prefix: '[ERROR]',
  },
  WARN: {
    method: 'warn',
    prefix: '[WARN]',
  },
  INFO: {
    method: 'info',
    prefix: '[INFO] ',
  },
  DEBUG: {
    method: 'log',
    prefix: '[DEBUG]',
  },
});

export default LogLevelEnum;
