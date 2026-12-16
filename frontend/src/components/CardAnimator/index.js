/**
 * CardAnimator
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Motion, spring, presets } from 'react-motion';
import cx from 'classnames';
import _ from 'lodash';

import './styles.scss';

const propTypes = {
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
  hoverZIndex: PropTypes.number,
};

const defaultProps = {
  children: null,
  hoverZIndex: 900,
};

class CardAnimator extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      isHover: false,
      isReadyForAnimation: false,
      collapsedHeight: 0,
      expandedHeight: 0,
      containerWidth: '100%',
    };

    this.springConfig = { ...presets.stiff, stiffness: 165, damping: 17 };
  }

  getDefaultStyle = () => ({
    t: 0,
    height: 0,
  });

  getHoverStyle = () => {
    const { expandedHeight } = this.state;

    return {
      t: spring(1, this.springConfig),
      height: spring(expandedHeight, this.springConfig),
    };
  };

  getNormalStyle = () => {
    const { collapsedHeight } = this.state;

    return {
      t: spring(0, this.springConfig),
      height: spring(collapsedHeight, this.springConfig),
    };
  };

  handleMouseEnter = () => {
    const { isReadyForAnimation } = this.state;

    if (
      !isReadyForAnimation &&
      this.node &&
      this.node.clientHeight < this.node.scrollHeight
    ) {
      this.setState({
        isHover: true,
        isReadyForAnimation: true,
        collapsedHeight: this.node.clientHeight,
        expandedHeight: this.node.scrollHeight,
      });
    } else {
      this.setState({
        isHover: true,
      });
    }
  };

  handleMouseMove = () => {
    const { isReadyForAnimation, isHover } = this.state;

    if (
      !isReadyForAnimation &&
      this.node &&
      this.node.clientHeight < this.node.scrollHeight
    ) {
      this.setState({
        isReadyForAnimation: true,
        collapsedHeight: this.node.clientHeight,
        expandedHeight: this.node.scrollHeight,
      });
    } else if (isReadyForAnimation && !isHover) {
      this.setState({
        isHover: true,
      });
    }
  };

  handleMouseLeave = () => {
    this.setState({
      isHover: false,
    });
  };

  storeContainerRef = node => {
    if (!node || this.node) return;

    this.node = node;
    this.setState({
      collapsedHeight: this.node.clientHeight,
      containerWidth: this.node.offsetWidth,
    });
  };

  render() {
    const { isHover, collapsedHeight, isReadyForAnimation } = this.state;
    const { hoverZIndex, children } = this.props;
    const containerStyle = {
      height: collapsedHeight > 0 ? collapsedHeight : '100%',
      maxHeight: collapsedHeight > 0 ? collapsedHeight : '100%',
      zIndex: isHover ? hoverZIndex : undefined,
      overflow: isReadyForAnimation ? 'visible' : 'hidden',
    };
    const motionStyle = isHover ? this.getHoverStyle() : this.getNormalStyle();
    const childrenIsFn = _.isFunction(children);
    const elementWrapperStyleName = cx('element-wrapper', {
      'element-wrapper--animation-ready': isReadyForAnimation,
    });

    return (
      <div
        style={containerStyle}
        styleName="container"
        ref={this.storeContainerRef}
        onMouseEnter={this.handleMouseEnter}
        onMouseLeave={this.handleMouseLeave}
        onMouseMove={this.handleMouseMove}
      >
        <Motion defaultStyle={this.getDefaultStyle()} style={motionStyle}>
          {({ t, height }) => {
            let child;
            if (childrenIsFn) {
              child = children({
                extended: isHover,
              });
            } else {
              child = React.cloneElement(React.Children.only(children), {
                extended: isHover,
              });
            }

            const wrapperStyle = isReadyForAnimation
              ? {
                  position: isHover || t > 0 ? 'absolute' : 'relative',
                  top: 0,
                  left: 0,
                  right: 0,
                  minHeight: collapsedHeight > 0 ? collapsedHeight : '100%',
                  height: !height ? undefined : height,
                  zIndex: t > 0 ? hoverZIndex - 1 : undefined,
                }
              : null;

            return (
              <div style={wrapperStyle} styleName={elementWrapperStyleName}>
                {child}
              </div>
            );
          }}
        </Motion>
      </div>
    );
  }
}

CardAnimator.propTypes = propTypes;
CardAnimator.defaultProps = defaultProps;

export default CardAnimator;
