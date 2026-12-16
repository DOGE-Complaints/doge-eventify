/**
 * AccountPage Messages
 *
 * This contains all the text for the AccountPage component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  header: {
    id: 'eventify.containers.AccountPage.header',
    defaultMessage: 'User profile settings',
  },
  metaTitle: {
    id: 'eventify.containers.AccountPage.metaTitle',
    defaultMessage: 'Eventify - Account settings',
  },
  mainInformation: {
    id: 'eventify.containers.AccountPage.mainInformation',
    defaultMessage: 'Main information',
  },
  infoAboutEmail: {
    id: 'eventify.containers.AccountPage.infoAboutEmail',
    defaultMessage:
      'We won’t share your private email address with other users',
  },
  changePasswordTitle: {
    id: 'eventify.containers.AccountPage.changePasswordTitle',
    defaultMessage: 'Change your password',
  },
  oldPasswordLabel: {
    id: 'eventify.containers.AccountPage.oldPasswordLabel',
    defaultMessage: 'Old password',
  },
  newPasswordLabel: {
    id: 'eventify.containers.AccountPage.newPasswordLabel',
    defaultMessage: 'New password',
  },
  confirmPasswordLabel: {
    id: 'eventify.containers.AccountPage.confirmPasswordLabel',
    defaultMessage: 'Confirm password',
  },
  newPasswordEqActualValidationErrMsg: {
    id: 'eventify.containers.AccountPage.newPasswordEqActualValidationErrMsg',
    defaultMessage: 'Please put a new password different from your actual one.',
  },
  passwordConfirmNotEqPasswordValidationErrMsg: {
    id:
      'eventify.containers.AccountPage.passwordConfirmNotEqPasswordValidationErrMsg',
    defaultMessage: 'Password and confirmation password do not match',
  },
  manageOrganiserButton: {
    id: 'eventify.containers.AccountPage.manageOrganiserButton',
    defaultMessage: 'Manage organiser profiles',
  },
});
