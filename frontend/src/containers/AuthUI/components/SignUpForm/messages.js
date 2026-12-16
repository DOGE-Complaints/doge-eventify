import { defineMessages } from 'react-intl';

export default defineMessages({
  emailFormTitle: {
    id: 'eventify.components.SignUpForm.form.title',
    defaultMessage:
      "Eventify is a <b>social network</b> where <b>people</b> and <b>organisations</b> can <b>connect</b> through a <b>structured search</b> based on their skills and interests in full <b>respect</b> of everyone's <b>privacy</b>.",
  },
  emailLabel: {
    id: 'eventify.components.SignUpForm.email.label',
    defaultMessage: 'Please enter your e-mail',
  },
  confirmationFormTitle: {
    id: 'eventify.components.SignUpForm.confirmationForm.title',
    defaultMessage:
      'You have received an e-mail with 4-digit code to the indicated address:',
  },
  codeLabel: {
    id: 'eventify.components.SignUpForm.code.label',
    defaultMessage: 'Please enter it here:',
  },
  passwordLabel: {
    id: 'eventify.components.SignUpForm.password.label',
    defaultMessage: 'Create password',
  },
  changeEmail: {
    id: 'eventify.components.SignUpForm.link.changeEmail',
    defaultMessage: 'Change e-mail',
  },
  resendCode: {
    id: 'eventify.components.SignUpForm.link.resendCode',
    defaultMessage: 'Resend code',
  },
  cancelButton: {
    id: 'eventify.components.SignUpForm.cancel.button',
    defaultMessage: 'Cancel',
  },
  signUpButton: {
    id: 'eventify.components.SignUpForm.signUp.button',
    defaultMessage: 'Sign up',
  },
  termsAndConditions: {
    id: 'eventify.components.SignUpForm.termsAndConditions',
    defaultMessage:
      'By submitting I agree to the <a href={termsLink} target="_blank">terms</a> and <a href={privacyLink} target="_blank">privacy</a>',
  },
});
