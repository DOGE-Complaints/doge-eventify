import React from 'react';
import PropTypes from 'prop-types';

import Icon from 'components/Icon';
import './styles.scss';

const propTypes = {
  wizardComponent: PropTypes.func.isRequired,
  hideModal: PropTypes.func.isRequired,

  className: PropTypes.string,
  style: PropTypes.object,
  withoutCross: PropTypes.bool,
  afficheId: PropTypes.number,
};

const defaultProps = {
  className: null,
  style: null,
  withoutCross: false,
  afficheId: null,
};

function Modal({
  afficheId,
  withoutCross,
  wizardComponent: Wizard,
  hideModal,
  className,
  style,
}) {
  return (
    <div
      styleName="modal create-event-modal"
      className={className}
      style={style}
    >
      {withoutCross || (
        <button type="button" styleName="modal__close" onClick={hideModal}>
          <Icon name="cross" fontSize="inherit" color="inherit" />
        </button>
      )}
      <Wizard afficheId={afficheId} onClose={hideModal} />
    </div>
  );
}

Modal.propTypes = propTypes;
Modal.defaultProps = defaultProps;

export default Modal;
