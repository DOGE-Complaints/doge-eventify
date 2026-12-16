/**
 * Modal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { spring, Motion } from 'react-motion';
import _ from 'lodash';

import { interpolator } from 'containers/ModalProvider';
import ModalPortal from 'components/ModalPortal';
import ModalContainer from 'components/ModalContainer';
import ModalDialog from 'components/ModalDialog';
import inIframe from 'utils/inIframe';
import './styles.scss';

const springConfig = { stiffness: 160, damping: 22, precision: 0.01 };
const defaultMotionStyle = { opacity: 0 };
const getMotionStyle = isVisible => ({
  opacity: spring(isVisible ? 1 : 0, springConfig),
});

const propTypes = {
  show: PropTypes.bool,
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
  show: false,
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

class Modal extends React.Component {
  constructor(props) {
    super(props);

    this.inIframe = false;

    this.state = {
      inAnimation: false,
      portalOpened: false,
      isVisible: false,
      isLeaving: false,
    };
  }

  UNSAFE_componentWillMount() {
    // if portal is created opened,
    // no animation is needed
    if (this.props.show) {
      this.setState({
        inAnimation: true,
        portalOpened: true,
        isVisible: true,
        isLeaving: false,
      });
    }
  }

  componentDidMount() {
    this.inIframe = inIframe();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    let nextState;

    // check if we just opened panel
    const hasOpened = !this.props.show && nextProps.show;
    if (hasOpened) {
      // check if we re-opened panel while closing
      const hasReopened = !this.state.isVisible && this.state.portalOpened;

      nextState = {
        portalOpened: true,
        inAnimation: true,
        isVisible: hasReopened,
        isLeaving: false,
      };
    }

    // check if we just closed panel
    const hasClosed = this.props.show && !nextProps.show;
    if (hasClosed) {
      nextState = { isVisible: false, inAnimation: true, isLeaving: true };
    }

    if (nextState) this.setState(nextState);
  }

  handlePortalOpen = () => {
    // portal just open, launch animation
    this.setState({ isVisible: true, isLeaving: false });
  };

  handleRest = () => {
    // if panel is not visible, close portal, else nothing
    this.setState(
      prevState =>
        prevState.isVisible
          ? {}
          : {
              inAnimation: false,
              portalOpened: false,
              isLeaving: false,
            },
    );
  };

  handleHide = () => {
    this.props.hideModal();
  };

  renderOverlay = ({ opacity }) => {
    const {
      hideModal,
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
    } = this.props;
    const { isLeaving } = this.state;
    const dialogProps = {
      children,
      hideModal,
      smallPaddigns,
      title,
      titleIntl,
      withButtons,
      onSave,
      size,
      style: {
        ...dialogStyle,
        ...interpolator.dialogInterpolation(opacity, isLeaving),
      },
      withoutInnerScrollbar,
      className: dialogClassName,
    };
    const portalProps = {
      show: this.state.portalOpened,
      onShow: this.handlePortalOpen,
      onHide: this.handleHide,
      backdropStyle: interpolator.backdropInterpolation(opacity),
    };

    return (
      <ModalPortal {...portalProps}>
        <ModalContainer alignTop={this.inIframe}>
          <ModalDialog {...dialogProps}>{children}</ModalDialog>
        </ModalContainer>
      </ModalPortal>
    );
  };

  render() {
    const { isVisible, portalOpened } = this.state;

    return (
      <div>
        {portalOpened && (
          <Motion
            defaultStyle={defaultMotionStyle}
            style={getMotionStyle(isVisible)}
            onRest={this.handleRest}
          >
            {this.renderOverlay}
          </Motion>
        )}
      </div>
    );
  }
}

Modal.propTypes = propTypes;
Modal.defaultProps = defaultProps;

export default Modal;
