import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  userNotFound: {
    id: 'eventify.constants.ApiGenericCodeEnum.userNotFound',
    defaultMessage: 'User not found',
  },
  emailConfirmationFailed: {
    id: 'eventify.constants.ApiGenericCodeEnum.emailConfirmationFailed',
    defaultMessage: 'Email confirmation failed',
  },
  passwordResetFailed: {
    id: 'eventify.constants.ApiGenericCodeEnum.passwordResetFailed',
    defaultMessage: 'Password reset failed',
  },
  oauthProviderNotFound: {
    id: 'eventify.constants.ApiGenericCodeEnum.oauthProviderNotFound',
    defaultMessage: 'OAuth provider not found',
  },
  loginFailed: {
    id: 'eventify.constants.ApiGenericCodeEnum.loginFailed',
    defaultMessage: 'Login failed',
  },
});

// Enum class
class ApiGenericCodeEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

ApiGenericCodeEnum.initEnum([
  'USER_NOT_FOUND',
  'EMAIL_CONFIRMATION_FAILED',
  'PASSWORD_RESET_FAILED',
  'OAUTH_PROVIDER_NOT_FOUND',
  'LOGIN_FAILED',
]);

export default ApiGenericCodeEnum;
