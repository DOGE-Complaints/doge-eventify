/**
 * Places
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import ModalDialog from 'components/ModalDialog';
import EditPlaceForm from './EditPlaceForm';
import messages from './messages';
import './styles.scss';

const propTypes = {
  onHide: PropTypes.func.isRequired,

  onCreateSuccess: PropTypes.func,
  target: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  disabled: PropTypes.bool,
  style: PropTypes.object,
  addressId: PropTypes.number,
};
const defaultProps = {
  onCreateSuccess: null,
  target: null,
  disabled: false,
  style: null,
  addressId: null,
};

class CreateNewPlaceModal extends React.PureComponent {
  render() {
    const {
      target,
      style,
      onHide,
      disabled,
      onCreateSuccess,
      addressId,
    } = this.props;

    const left = _.get(style, 'left', 0);
    const finalStyle = _.isElement(target)
      ? { ...style, left: left - target.offsetWidth / 2 }
      : style;

    return (
      <div styleName="modal-wrap" style={finalStyle}>
        <ModalDialog
          titleIntl={messages.createNewPlace}
          styleName="modal"
          hideModal={onHide}
        >
          <EditPlaceForm
            onHide={onHide}
            onSubmitSuccess={onCreateSuccess}
            disabled={disabled}
            addressId={addressId}
          />
        </ModalDialog>
      </div>
    );
  }
}

CreateNewPlaceModal.propTypes = propTypes;
CreateNewPlaceModal.defaultProps = defaultProps;

export default CreateNewPlaceModal;
