/**
 *
 * ModalProvider
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';
import { spring, Motion, TransitionMotion } from 'react-motion';
import { Modal as ROModal } from 'react-overlays';
import shallowequal from 'shallowequal';

import ModalContainer from 'components/ModalContainer';
import ModalDialog from 'components/ModalDialog';
import shallowEqualArrays from 'utils/shallowEqualArrays';
import * as actions from './actions';
import { makeSelectStack } from './selectors';
import eventEmitter from './eventEmitter';
import { dialogInterpolation, backdropParams } from './interpolator';

const springConfig = { stiffness: 160, damping: 22, precision: 0.01 };
const defaultStyle = {
  display: 'block',
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 9000,
  overflow: 'auto',
};
const baseBackdropStyle = {
  position: 'fixed',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  zIndex: 15,
  background: '#000',
  transition: 'none',
};
const defaultBackdropStyle = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export class ModalProvider extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      inAnimation: false,
      isLeaving: false,
      leavingModals: [],
    };
  }

  componentDidMount() {
    eventEmitter.on('showModal', props => this.props.showModal(props));
    // TODO: close modals on route change
    // this.unlistenHistory = this.props.history.listen(location => {
    //   if (this.props.location.pathname !== location.pathname) {
    //     _.defer(this.props.hideAll);
    //   }
    // });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (!shallowEqualArrays(nextProps.stack, this.props.stack, _.isEqual)) {
      this.setState({
        inAnimation: true,
        isLeaving: nextProps.stack.length === 0,
      });
    }
  }

  shouldComponentUpdate(nextProps, nextState) {
    const { stack } = this.props;
    const { inAnimation, isLeaving, leavingModals } = this.state;

    return (
      nextState.inAnimation !== inAnimation ||
      nextState.isLeaving !== isLeaving ||
      nextState.leavingModals.length !== leavingModals ||
      !shallowEqualArrays(nextProps.stack, stack, shallowequal)
    );
  }

  componentWillUnmount() {
    eventEmitter.removeListener('showModal');
  }

  getModalKey = modalId => `@${this.constructor.name}_MODAL_${modalId}`;

  getBackdropStyle = () => {
    const opacity = this.state.isLeaving ? 0 : backdropParams.maxOpacity;
    return {
      opacity: spring(opacity, springConfig),
    };
  };

  getDefaultStyles = () =>
    this.props.stack.map(modal => ({
      key: this.getModalKey(modal.id),
      data: modal,
      style: {
        opacity: _.get(modal, 'props.skipInitialAnimation', false) ? 1 : 0,
      },
    }));

  getStyles = () =>
    this.props.stack.map(modal => ({
      key: this.getModalKey(modal.id),
      data: modal,
      style: {
        opacity: spring(1, springConfig),
      },
    }));

  handleRestBackdropAnimation = () => {
    this.setState(() => ({
      inAnimation: false,
      isLeaving: false,
      leavingModals: [],
    }));
  };

  hideLastModal = () => {
    const modal = _.last(this.props.stack);
    if (modal) {
      this.setState(prevState => {
        this.props.hideModal(modal.id);

        if (_.isFunction(_.get(modal, 'props.onHide'))) {
          modal.props.onHide();
        }

        return { leavingModals: [...prevState.leavingModals, modal] };
      });
    }
  };

  willLeave() {
    return {
      opacity: spring(0, springConfig),
    };
  }

  renderDialogs() {
    const { isLeaving } = this.state;
    return (
      <TransitionMotion
        defaultStyles={this.getDefaultStyles()}
        styles={this.getStyles}
        willLeave={this.willLeave}
      >
        {styles => (
          <div tabIndex="-1">
            {styles.map(({ key, data, style }) => {
              const { component, ...props } = data.props;
              const Component = component || ModalDialog;
              const hideModal = () => {
                this.props.hideModal(data.id);
                if (_.isFunction(props.onHide)) {
                  props.onHide();
                }
              };
              const componentStyle = dialogInterpolation(
                style.opacity,
                isLeaving,
              );
              return (
                <ModalContainer key={key}>
                  <Component
                    {...props}
                    style={componentStyle}
                    hideModal={hideModal}
                  />
                </ModalContainer>
              );
            })}
          </div>
        )}
      </TransitionMotion>
    );
  }

  renderBackdrop = props => {
    const { stack } = this.props;
    const defaultMotionStyle = _.get(
      stack,
      '0.props.skipInitialAnimation',
      false,
    )
      ? defaultBackdropStyle.visible
      : defaultBackdropStyle.hidden;
    return (
      <Motion
        defaultStyle={defaultMotionStyle}
        style={this.getBackdropStyle()}
        onRest={this.handleRestBackdropAnimation}
      >
        {style => <div {...props} style={{ ...baseBackdropStyle, ...style }} />}
      </Motion>
    );
  };

  render() {
    const { stack } = this.props;
    const showPortal = this.state.inAnimation || stack.length > 0;
    return (
      <ROModal
        containerClassName="modal-container"
        style={defaultStyle}
        onHide={this.hideLastModal}
        renderBackdrop={this.renderBackdrop}
        show={showPortal}
        autoFocus
      >
        {this.renderDialogs()}
      </ROModal>
    );
  }
}

ModalProvider.propTypes = {
  stack: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      props: PropTypes.object,
    }),
  ).isRequired,
  showModal: PropTypes.func.isRequired,
  hideModal: PropTypes.func.isRequired,
  hideAll: PropTypes.func.isRequired,
};

const mapStateToProps = createStructuredSelector({
  stack: makeSelectStack(),
});

const mapDispatchToProps = {
  showModal: actions.showModal,
  hideModal: actions.hideModal,
  hideAll: actions.hideAllModals,
};

export default connect(mapStateToProps, mapDispatchToProps)(ModalProvider);
