/**
 * Api errors
 */

const BaseError = require('./base');

class ApiError extends BaseError {
  constructor({ message, url, code, status = 400, headers = {} }) {
    super(message);

    this.url = url;
    this.code = code;
    this.status = status;
    this.headers = headers;
  }
}

// Not found
class ApiNotFoundError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 404;
  }
}
class ApiUserNotFoundError extends ApiNotFoundError {}
class ApiProviderNotFoundError extends ApiNotFoundError {}
class ApiItemNotFoundError extends ApiNotFoundError {}
class ApiRouteNotFoundError extends ApiNotFoundError {}

// Validation
class ApiValidationError extends ApiError {
  constructor({ fields, ...args }) {
    super(...args);
    this.status = 422;
    this.fields = fields;
  }
}
class ApiValidationFieldRequiredError extends ApiValidationError {}

// Conflict
class ApiConflictError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 409;
  }
}
class ApiUserExistsError extends ApiConflictError {}
class ApiEmailExistsError extends ApiConflictError {}

// Token
class ApiTokenError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 422;
  }
}
class ApiTokenInvalidError extends ApiTokenError {}
class ApiTokenExpiredError extends ApiTokenError {}

// Auth
class ApiLoginError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 401;
  }
}

class ApiEmailConfirmationError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 422;
  }
}
class ApiPasswordResetError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 422;
  }
}

// Etc
class ApiUserNotInOrganiserError extends ApiError {}
class ApiTooManyRequestsError extends ApiError {
  constructor(...args) {
    super(...args);
    this.status = 429;
  }
}

module.exports = {
  ApiError,
  ApiNotFoundError,
  ApiUserNotFoundError,
  ApiProviderNotFoundError,
  ApiItemNotFoundError,
  ApiRouteNotFoundError,
  ApiValidationError,
  ApiValidationFieldRequiredError,
  ApiConflictError,
  ApiUserExistsError,
  ApiEmailExistsError,
  ApiTokenError,
  ApiTokenInvalidError,
  ApiTokenExpiredError,
  ApiLoginError,
  ApiEmailConfirmationError,
  ApiPasswordResetError,
  ApiUserNotInOrganiserError,
  ApiTooManyRequestsError,
};
