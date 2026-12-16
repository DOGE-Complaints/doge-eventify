/**
 * ModalPortal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Modal } from 'react-overlays';
import { noop } from 'lodash';
import Immutable from 'seamless-immutable';

import styles from './styles.scss';

const defaultStyle = Immutable.from({
  display: 'block',
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 9000,
  overflow: 'auto',
});

const propTypes = {
  children: PropTypes.node,
  show: PropTypes.bool,
  style: PropTypes.object,
  backdropStyle: PropTypes.object,
  onShow: PropTypes.func,
  onHide: PropTypes.func,
};

const defaultProps = {
  children: null,
  show: false,
  style: defaultStyle,
  backdropStyle: null,
  onShow: noop,
  onHide: noop,
};

class ModalPortal extends React.PureComponent {
  handleShow = () => {
    const { onShow } = this.props;

    if (this.modal && this.modal.backdrop) {
      const containerElement = this.modal.getDialogElement().firstElementChild;

      // If container has scrollbar reduce backdrop right
      if (
        containerElement &&
        window.innerHeight < containerElement.clientHeight
      ) {
        this.modal.backdrop.style.right = '15px';
      }
    }

    onShow();
  };

  refModal = modal => {
    this.modal = modal;
  };

  render() {
    const { show, children, style, backdropStyle, onHide } = this.props;
    return (
      <Modal
        style={style}
        backdropStyle={backdropStyle}
        backdropClassName={styles.backdrop}
        containerClassName="modal-container"
        onShow={this.handleShow}
        onHide={onHide}
        show={show}
        ref={this.refModal}
        autoFocus={false}
        enforceFocus={false}
      >
        <div>{children}</div>
      </Modal>
    );
  }
}

ModalPortal.propTypes = propTypes;
ModalPortal.defaultProps = defaultProps;

export default ModalPortal;
