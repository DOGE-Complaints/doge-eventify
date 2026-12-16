/**
 * Popover
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import { Overlay } from 'react-overlays';

import PopoverOverlay from './PopoverOverlay';
import './styles.scss';

class Popover extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      show: false,
    };
  }

  show = () => {
    if (this.props.disabled) return;

    this.setState({ show: true });
  };

  hide = () => {
    this.props.onHide();
    this.setState({ show: false });
  };

  render() {
    const {
      children,
      overlay,
      placement,
      align,
      noPaddings,
      disabled,
    } = this.props;
    const wrapperStyleName = cx('wrapper', {
      'wrapper--overlay-show': this.state.show,
      'wrapper--disabled': disabled,
    });
    return (
      <div styleName={wrapperStyleName}>
        <div // eslint-disable-line jsx-a11y/no-static-element-interactions
          styleName="trigger"
          ref={target => {
            this.trigger = target;
          }}
          onClick={this.show}
        >
          {children}
        </div>

        <Overlay
          show={this.state.show}
          container={this}
          placement={placement}
          target={() => this.trigger}
          onHide={this.hide}
          rootClose
        >
          <PopoverOverlay
            show={this.show}
            hide={this.hide}
            align={align}
            noPaddings={noPaddings}
          >
            {overlay}
          </PopoverOverlay>
        </Overlay>
      </div>
    );
  }
}

Popover.propTypes = {
  overlay: PropTypes.func.isRequired,
  children: PropTypes.element.isRequired,
  placement: PropTypes.oneOf(['top', 'right', 'bottom', 'left']),
  onHide: PropTypes.func,
  align: PropTypes.oneOf(['left', 'right']),
  noPaddings: PropTypes.bool,
};

Popover.defaultProps = {
  placement: 'bottom',
  onHide: () => {},
  align: 'left',
  noPaddings: false,
};

export default Popover;
