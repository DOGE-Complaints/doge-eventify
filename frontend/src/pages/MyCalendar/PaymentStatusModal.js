/**
 * PaymentStatusModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import ModalDialog from 'components/ModalDialog';
import Button from 'components/Button';
import { actionsMessages } from 'commonMessages';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,

  handleClose: PropTypes.func,
  style: PropTypes.object,
};

const defaultProps = {
  handleClose: null,
  style: null,
};

function PaymentStatusModal({ hideModal, handleClose, style }) {
  const handleClick = () => {
    if (_.isFunction(handleClose)) handleClose();
    hideModal();
  };

  return (
    <ModalDialog
      inOverlay={false}
      size="small"
      style={style}
      titleIntl={messages.paymentStatusModalHeader}
    >
      <FormattedMessage {...messages.paymentStatusModalDesc} />

      <div styleName="payment-modal-footer">
        <Button type="success" onClick={handleClick}>
          <FormattedMessage {...actionsMessages.closeText} />
        </Button>
      </div>
    </ModalDialog>
  );
}

PaymentStatusModal.propTypes = propTypes;
PaymentStatusModal.defaultProps = defaultProps;

export default PaymentStatusModal;
