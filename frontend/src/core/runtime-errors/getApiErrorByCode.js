const apiErrors = require('./api');

module.exports = code => {
  if (!code) return apiErrors.ApiError;

  let returnValue;

  switch (code) {
    case 'NOT_FOUND': {
      returnValue = apiErrors.ApiNotFoundError;
      break;
    }
    case 'USER_NOT_FOUND': {
      returnValue = apiErrors.ApiUserNotFoundError;
      break;
    }
    case 'OAUTH_PROVIDER_NOT_FOUND': {
      returnValue = apiErrors.ApiProviderNotFoundError;
      break;
    }
    case 'ITEM_NOT_FOUND': {
      returnValue = apiErrors.ApiItemNotFoundError;
      break;
    }
    case 'VALIDATION_FAILED': {
      returnValue = apiErrors.ApiValidationError;
      break;
    }
    case 'EMAIL_CONFIRMATION_FAILED': {
      returnValue = apiErrors.ApiEmailConfirmationError;
      break;
    }
    case 'PASSWORD_RESET_FAILED': {
      returnValue = apiErrors.ApiPasswordResetError;
      break;
    }
    case 'LOGIN_FAILED': {
      returnValue = apiErrors.ApiLoginError;
      break;
    }
    case 'TOKEN_INVALID': {
      returnValue = apiErrors.ApiTokenInvalidError;
      break;
    }
    case 'TOKEN_EXPIRED': {
      returnValue = apiErrors.ApiTokenExpiredError;
      break;
    }
    case 'USER_NOT_IN_ORGANISER': {
      returnValue = apiErrors.ApiUserNotInOrganiserError;
      break;
    }
    case 'PASSWORD_REQUIRED': {
      returnValue = apiErrors.ApiError;
      break;
    }
    case 'USER_EXISTS': {
      returnValue = apiErrors.ApiUserExistsError;
      break;
    }
    case 'EMAIL_EXISTS': {
      returnValue = apiErrors.ApiEmailExistsError;
      break;
    }
    case 'FIELD_REQUIRED': {
      returnValue = apiErrors.ApiValidationFieldRequiredError;
      break;
    }
    case 'TOO_MANY_REQUESTS': {
      returnValue = apiErrors.ApiTooManyRequestsError;
      break;
    }
    default: {
      returnValue = apiErrors.ApiError;
    }
  }

  return returnValue;
};
