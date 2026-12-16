/**
 *
 * ScrollLock
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import _isElement from 'lodash/isElement';

import canUseDom from 'utils/canUseDom';
import './styles.scss';

const propTypes = {
  scrollTarget: PropTypes.object,
  preventContentJumping: PropTypes.bool,
};

const defaultProps = {
  scrollTarget: null,
  preventContentJumping: false,
};

function preventTouchMove(e) {
  e.preventDefault();
}

function allowTouchMove(e) {
  e.stopPropagation();
}

function preventInertiaScroll() {
  const top = this.scrollTop;
  const totalScroll = this.scrollHeight;
  const currentScroll = top + this.offsetHeight;

  if (top === 0) {
    this.scrollTop = 1;
  } else if (currentScroll === totalScroll) {
    this.scrollTop = top - 1;
  }
}

const listenerOptions = { capture: false, passive: false };

class ScrollLock extends React.PureComponent {
  componentDidMount() {
    if (!canUseDom()) return;

    const scrollTarget = this.props.scrollTarget;
    const target = document.body;

    if (this.props.preventContentJumping) {
      const scrollbarWidth = window.innerWidth - document.body.clientWidth;

      target.style.paddingRight = `${scrollbarWidth}px`;
    }
    target.style.overflowY = 'hidden';

    target.addEventListener('touchmove', preventTouchMove, listenerOptions);

    if (_isElement(scrollTarget)) {
      scrollTarget.addEventListener(
        'touchstart',
        preventInertiaScroll,
        listenerOptions,
      );
      scrollTarget.addEventListener(
        'touchmove',
        allowTouchMove,
        listenerOptions,
      );
    }
  }

  componentWillUnmount() {
    if (!canUseDom()) return;

    const scrollTarget = this.props.scrollTarget;
    const target = document.body;

    if (this.props.preventContentJumping) {
      target.style.paddingRight = '';
    }
    target.style.overflowY = '';

    target.removeEventListener('touchmove', preventTouchMove, listenerOptions);

    if (_isElement(scrollTarget)) {
      scrollTarget.removeEventListener(
        'touchstart',
        preventInertiaScroll,
        listenerOptions,
      );
      scrollTarget.removeEventListener(
        'touchmove',
        allowTouchMove,
        listenerOptions,
      );
    }
  }

  render() {
    return null;
  }
}

ScrollLock.propTypes = propTypes;
ScrollLock.defaultProps = defaultProps;

export default ScrollLock;
