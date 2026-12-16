import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import * as validator from 'utils/validator';
import messages from './messages';

/**
 * Base password validation:
 * - Required
 * - Length >= 7
 */
export const basePasswdValidations = [
  validator.required,
  validator.minLength(7),
];

const isPasswdHasBaseErrors = _.overSome(basePasswdValidations);

/**
 * New password validation:
 * - Base validations
 * - New password !== old password
 */
const validateNewPasswdNotEqOldPasswd = (value, { oldPassword }) =>
  !isPasswdHasBaseErrors(oldPassword) && oldPassword === value ? (
    <FormattedMessage {...messages.newPasswordEqActualValidationErrMsg} />
  ) : (
    undefined
  );

export const newPasswdValidations = [
  ...basePasswdValidations,
  validateNewPasswdNotEqOldPasswd,
];

/**
 * Confirmation password validation
 * - Base validations
 * - New password === confirmation password
 */
const validateNewPasswdConfirm = (value, { password }) =>
  value !== password ? (
    <FormattedMessage
      {...messages.passwordConfirmNotEqPasswordValidationErrMsg}
    />
  ) : (
    undefined
  );

export const confirmPasswdValidations = [
  ...basePasswdValidations,
  validateNewPasswdConfirm,
];
