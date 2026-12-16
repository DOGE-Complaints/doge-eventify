import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import ModalPortal from 'components/ModalPortal';
import ModalContainer from 'components/ModalContainer';
import ModalDialog from 'components/ModalDialog';

const propTypes = {
  children: PropTypes.node.isRequired,
  hideModal: PropTypes.func,
  title: PropTypes.string,
  titleIntl: PropTypes.object,
  smallPaddigns: PropTypes.bool,
  withButtons: PropTypes.bool,
  onSave: PropTypes.func,
  size: PropTypes.oneOf(['tiny', 'small', 'medium', 'large', 'wide']),
  withoutInnerScrollbar: PropTypes.bool,
  dialogClassName: PropTypes.string,
  dialogStyle: PropTypes.object,
};

const defaultProps = {
  hideModal: _.noop,
  title: null,
  titleIntl: null,
  smallPaddigns: false,
  withButtons: false,
  onSave: null,
  size: null,
  withoutInnerScrollbar: false,
  dialogClassName: '',
  dialogStyle: {},
};

function ModalStatic(props) {
  const {
    smallPaddigns,
    children,
    title,
    titleIntl,
    withButtons,
    onSave,
    size,
    withoutInnerScrollbar,
    dialogClassName,
    dialogStyle,
    hideModal,
  } = props;
  const dialogProps = {
    children,
    hideModal,
    smallPaddigns,
    title,
    titleIntl,
    withButtons,
    onSave,
    size,
    style: dialogStyle,
    withoutInnerScrollbar,
    className: dialogClassName,
  };
  const portalProps = {
    show: true,
    onHide: hideModal,
  };

  return (
    <ModalPortal {...portalProps}>
      <ModalContainer>
        <ModalDialog {...dialogProps}>{children}</ModalDialog>
      </ModalContainer>
    </ModalPortal>
  );
}

ModalStatic.propTypes = propTypes;
ModalStatic.defaultProps = defaultProps;

export default ModalStatic;
