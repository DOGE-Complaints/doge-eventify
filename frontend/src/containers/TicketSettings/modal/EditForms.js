/**
 * PricesModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';

import ModalDialog from 'components/ModalDialog';
import FormattedPrice from 'components/FormattedPrice';
import Button from 'components/Button';

import messages from '../messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
};

class PricesModal extends React.PureComponent {
  handleSave = () => {};

  render() {
    const { hideModal, ...modalProps } = this.props;

    return (
      <ModalDialog
        {...modalProps}
        hideModal={hideModal}
        size="small"
        titleIntl={messages.editRegistrationForms}
        withButtons
        onSave={this.handleSave}
      >
        <div>123</div>
      </ModalDialog>
    );
  }
}

PricesModal.propTypes = propTypes;

export default PricesModal;
