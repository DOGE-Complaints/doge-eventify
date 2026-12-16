/**
 * UserLanguagesSelectModal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { intlShape, injectIntl } from 'react-intl';

import Modal from 'components/Modal';
import Form from './Form';
import messages from './messages';

const propTypes = {
  modalOpen: PropTypes.bool.isRequired,
  closeModal: PropTypes.func.isRequired,
  intl: intlShape.isRequired,
};

const defaultProps = {};

class UserLanguagesSelectModal extends React.PureComponent {
  constructor(props) {
    super(props);

    this.modalTitle = this.props.intl.formatMessage(messages.modalTitle);
  }

  render() {
    const { modalOpen, closeModal, ...props } = this.props;
    return (
      <Modal
        title={this.modalTitle}
        show={modalOpen}
        hideModal={closeModal}
        size="small"
        showTitle
        smallPaddigns
      >
        <Form {...props} onCancel={closeModal} afterSave={closeModal} />
      </Modal>
    );
  }
}

UserLanguagesSelectModal.propTypes = propTypes;
UserLanguagesSelectModal.defaultProps = defaultProps;

export default injectIntl(UserLanguagesSelectModal);
