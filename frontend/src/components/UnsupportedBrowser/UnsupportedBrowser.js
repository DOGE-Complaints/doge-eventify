/**
 * UnsupportedBrowser
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';

import isUnsupportedDevice from 'shared/isUnsupportedDevice';
import { actions as modalActions } from 'containers/ModalProvider';
import UnsupportedBrowserModal from './Modal';

const propTypes = {
  showWarningModal: PropTypes.func.isRequired,
  userAgentHeader: PropTypes.string,
};

const defaultProps = {
  userAgentHeader: null,
};

class UnsupportedBrowser extends React.PureComponent {
  componentDidMount() {
    const { userAgentHeader, showWarningModal } = this.props;

    if (isUnsupportedDevice(userAgentHeader)) {
      showWarningModal();
    }
  }

  render() {
    return null;
  }
}

UnsupportedBrowser.propTypes = propTypes;
UnsupportedBrowser.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    showWarningModal: () =>
      dispatch(
        modalActions.showModal({
          component: UnsupportedBrowserModal,
        }),
      ),
  };
}

export default connect(null, mapDispatchToProps)(UnsupportedBrowser);
