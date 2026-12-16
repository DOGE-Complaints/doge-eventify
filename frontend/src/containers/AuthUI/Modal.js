import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';

import Modal from 'components/Modal';
import { makeSelectModalShow } from './selectors';
import { hideAuthModal, showAuthModal } from './actions';
import Forms from './Forms';

const propTypes = {
  hideModal: PropTypes.func.isRequired,

  show: PropTypes.bool,
};

const defaultProps = {
  show: false,
};

export class AuthModal extends React.PureComponent {
  render() {
    const { show, hideModal } = this.props;

    return (
      <Modal
        show={show}
        size="wide"
        hideModal={hideModal}
        dialogStyle={{ maxWidth: 430 }}
      >
        <Forms onCancel={hideModal} />
      </Modal>
    );
  }
}

AuthModal.propTypes = propTypes;
AuthModal.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  show: makeSelectModalShow(),
});

const mapDispatchToProps = dispatch => ({
  hideModal: () => dispatch(hideAuthModal()),
  showModal: tab => dispatch(showAuthModal(tab)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AuthModal);
