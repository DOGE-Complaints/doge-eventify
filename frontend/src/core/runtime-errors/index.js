const BaseError = require('./base');
const apiErrors = require('./api');
const getApiErrorByCode = require('./getApiErrorByCode');

/**
 * Common
 */
class EnumError extends BaseError {}
class ValidationError extends BaseError {}
class InternalImplError extends BaseError {}
class AppConfigurationError extends BaseError {}
class PermissionError extends BaseError {}
class CancelRequestError extends BaseError {
  constructor(...args) {
    super(...args);

    // Need for axios.isCancel detection
    this.__CANCEL__ = true; // eslint-disable-line no-underscore-dangle
  }
}
class JsonWebTokenError extends BaseError {}
class TokenExpiredError extends JsonWebTokenError {
  constructor({ expiredAt, ...args }) {
    super(...args);
    this.expiredAt = expiredAt;
  }
}

module.exports = {
  apiErrors,
  getApiErrorByCode,
  EnumError,
  ValidationError,
  InternalImplError,
  AppConfigurationError,
  PermissionError,
  CancelRequestError,
  JsonWebTokenError,
  TokenExpiredError,
};
