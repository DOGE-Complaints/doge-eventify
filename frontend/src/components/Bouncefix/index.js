/**
 *
 * Bouncefix
 *
 */

import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

const propTypes = {
  component: PropTypes.node,
  style: PropTypes.object,
  className: PropTypes.string,
};

const defaultProps = {
  component: 'div',
  style: null,
  className: null,
};

class Bouncefix extends React.PureComponent {
  onTouchStart = () => {
    const isScrollable = this.element.scrollHeight > this.element.offsetHeight;

    // If scrollable, adjust
    if (isScrollable) {
      this.blockTouchMove = false;
      this.scrollToEnd();
      return;
    }

    // Else block touchmove
    this.blockTouchMove = true;
  };

  onTouchMove = e => {
    if (this.blockTouchMove) {
      e.preventDefault();
    }
  };

  onTouchEnd = () => {
    this.blockTouchMove = false;
  };

  scrollToEnd() {
    const curPos = this.element.scrollTop;
    const height = this.element.offsetHeight;
    const scroll = this.element.scrollHeight;

    // If at top, bump down 1px
    if (curPos <= 0) {
      this.element.scrollTop = 1; // eslint-disable-line no-param-reassign
    }

    // If at bottom, bump up 1px
    if (curPos + height >= scroll) {
      this.element.scrollTop = scroll - height - 1; // eslint-disable-line no-param-reassign
    }
  }

  storeRef = element => (this.element = element);

  render() {
    const { component: Component, ...restProps } = this.props;
    const props = Object.assign({}, restProps, {
      onTouchStart: this.onTouchStart,
      onTouchMove: this.onTouchMove,
      onTouchEnd: this.onTouchEnd,
      onTouchCancel: this.onTouchEnd,
      ref: this.storeRef,
    });

    return <Component {...props} />;
  }
}

Bouncefix.propTypes = propTypes;
Bouncefix.defaultProps = defaultProps;

export default Bouncefix;
