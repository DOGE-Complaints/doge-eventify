import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';

import Button from 'components/Button';
import ModalDialog from 'components/ModalDialog';
import Heading from 'components/Heading';
import messages from '../messages';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  style: PropTypes.object.isRequired,
};

/* Signup success */
export function SignupSuccessModal({ hideModal, style }) {
  return (
    <ModalDialog hideModal={hideModal} style={style}>
      <Heading level={3} align="center">
        <FormattedMessage {...messages.signUpSuccessModalTitle} />
      </Heading>

      <p>
        <FormattedHTMLMessage {...messages.signUpSuccessModalContent} />
      </p>

      <Button type="info" onClick={hideModal} wide>
        <FormattedMessage {...messages.signUpSuccessModalButton} />
      </Button>
    </ModalDialog>
  );
}
SignupSuccessModal.propTypes = propTypes;

/* Reset password request success */
export function ResetPasswordRequestSuccessModal({ hideModal, style }) {
  return (
    <ModalDialog hideModal={hideModal} style={style}>
      <Heading level={3} align="center">
        <FormattedMessage {...messages.forgotPasswordSuccessModalTitle} />
      </Heading>

      <p>
        <FormattedHTMLMessage {...messages.forgotPasswordSuccessModalContent} />
      </p>

      <Button type="info" onClick={hideModal} wide>
        <FormattedMessage {...messages.forgotPasswordSuccessModalButton} />
      </Button>
    </ModalDialog>
  );
}
ResetPasswordRequestSuccessModal.propTypes = propTypes;

/* Reset password success */
export function ResetPasswordSuccessModal({ hideModal, style }) {
  return (
    <ModalDialog hideModal={hideModal} style={style}>
      <Heading level={3} align="center">
        <FormattedMessage {...messages.resetPasswordSuccessModalTitle} />
      </Heading>

      <p>
        <FormattedHTMLMessage {...messages.resetPasswordSuccessModalContent} />
      </p>

      <Button type="info" onClick={hideModal} wide>
        <FormattedMessage {...messages.resetPasswordSuccessModalButton} />
      </Button>
    </ModalDialog>
  );
}
ResetPasswordSuccessModal.propTypes = propTypes;
