import React from 'react';
import _debounce from 'lodash/debounce';

/**
 * AutoHideStickyHeader
 */

import PropTypes from 'prop-types';

import raf from 'raf';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  children: PropTypes.element.isRequired,

  upTolerance: PropTypes.number,
  downTolerance: PropTypes.number,
};

const defaultProps = {
  upTolerance: 10,
  downTolerance: 6,
};

const DIRECTION_UP = 2;
const DIRECTION_DOWN = 4;

class AutoHideStickyHeader extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      fixed: false,
      pinned: false,
      scrollTop: 0,
      top: 0,
      inViewport: true,
    };

    this.ticking = false;
    this.currentScrollY = 0;
    this.lastKnownScrollY = 0;

    this.onWindowResize = _debounce(this.onWindowResize, 200);
  }

  componentDidMount() {
    this.headerHeight = this.stickyHeaderElement.offsetHeight;

    const width = this.positionerElement.clientWidth;
    this.stickyHeaderElement.style.width = `${width}px`;

    window.addEventListener('scroll', this.handleScroll);
    window.addEventListener('resize', this.onWindowResize);
  }

  componentWillUnmount() {
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.onWindowResize);
  }

  onWindowResize = () => {
    if (this.positionerElement && this.stickyHeaderElement) {
      const width = this.positionerElement.clientWidth;
      this.stickyHeaderElement.style.width = `${width}px`;

      this.headerHeight = this.stickyHeaderElement.offsetHeight;
    }
  };

  getScrollY = () => {
    if (window.pageYOffset !== undefined) {
      return window.pageYOffset;
    } else if (window.scrollTop !== undefined) {
      return window.scrollTop;
    }
    return (
      document.documentElement ||
      document.body.parentNode ||
      document.body
    ).scrollTop;
  };

  getViewportHeight = () =>
    window.innerHeight ||
    document.documentElement.clientHeight ||
    document.body.clientHeight;

  getDocumentHeight = () => {
    const body = document.body;
    const documentElement = document.documentElement;

    return Math.max(
      body.scrollHeight,
      documentElement.scrollHeight,
      body.offsetHeight,
      documentElement.offsetHeight,
      body.clientHeight,
      documentElement.clientHeight,
    );
  };

  getElementPhysicalHeight = elm =>
    Math.max(elm.offsetHeight, elm.clientHeight);

  getElementHeight = elm =>
    Math.max(elm.scrollHeight, elm.offsetHeight, elm.clientHeight);

  getScrollerPhysicalHeight = () => {
    const parent = window;

    return parent === window || parent === document.body
      ? this.getViewportHeight()
      : this.getElementPhysicalHeight(parent);
  };

  getScrollerHeight = () => {
    const parent = window;

    return parent === window || parent === document.body
      ? this.getDocumentHeight()
      : this.getElementHeight(parent);
  };

  getPositionerOffsetTop = () => {
    const positioner = this.positionerElement;
    const positionerRect = positioner.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    return positionerRect.top + scrollTop;
  };

  refStickyHeader = stickyHeader => {
    this.stickyHeaderElement = stickyHeader;
  };

  refPositioner = positioner => {
    this.positionerElement = positioner;
  };

  handleScroll = () => {
    if (!this.ticking) {
      this.ticking = true;
      raf(this.update);
    }
  };

  handleFix = () => {
    this.setState({
      fixed: true,
    });
  };

  handleUnfix = () => {
    this.setState({
      fixed: false,
    });
  };

  handlePin = () => {
    this.setState({
      pinned: true,
    });
  };

  handleUnpin = () => {
    this.setState({
      pinned: false,
    });
  };

  shouldUpdate = (
    lastKnownScrollY = 0,
    currentScrollY = 0,
    props = {},
    state = {},
  ) => {
    const posOffsetTop = this.getPositionerOffsetTop();
    const scrollDirection =
      currentScrollY >= lastKnownScrollY ? DIRECTION_DOWN : DIRECTION_UP;
    const distanceScrolled = Math.abs(currentScrollY - lastKnownScrollY);

    const visible = currentScrollY < posOffsetTop + this.headerHeight;
    this.setState({
      inViewport: visible,
    });

    // We're past the header and scrolling down.
    // We transition to "unpinned" if necessary.
    if (!state.fixed && currentScrollY > posOffsetTop + this.headerHeight * 2) {
      return {
        action: 'fix',
        scrollDirection,
        distanceScrolled,
      };
    } else if (state.fixed && currentScrollY < posOffsetTop) {
      return {
        action: 'unfix',
        scrollDirection,
        distanceScrolled,
      };
    }
    if (
      scrollDirection === DIRECTION_DOWN &&
      state.pinned &&
      state.fixed &&
      currentScrollY > posOffsetTop + this.headerHeight &&
      distanceScrolled > props.downTolerance
    ) {
      return {
        action: 'unpin',
        scrollDirection,
        distanceScrolled,
      };
    } else if (
      scrollDirection === DIRECTION_UP &&
      state.pinned &&
      state.fixed &&
      currentScrollY < posOffsetTop
    ) {
      return {
        action: 'unpin',
        scrollDirection,
        distanceScrolled,
      };
    } else if (
      scrollDirection === DIRECTION_UP &&
      currentScrollY > posOffsetTop &&
      distanceScrolled > props.upTolerance &&
      !state.pinned
    ) {
      return {
        action: 'pin',
        scrollDirection,
        distanceScrolled,
      };
    }
    return {
      action: 'none',
      scrollDirection,
      distanceScrolled,
    };
  };

  isOutOfBound = currentScrollY => {
    const pastTop = currentScrollY < 0;

    const scrollerPhysicalHeight = this.getScrollerPhysicalHeight();
    const scrollerHeight = this.getScrollerHeight();

    const pastBottom = currentScrollY + scrollerPhysicalHeight > scrollerHeight;

    return pastTop || pastBottom;
  };

  update = () => {
    this.currentScrollY = this.getScrollY();

    if (!this.isOutOfBound(this.currentScrollY)) {
      const { action } = this.shouldUpdate(
        this.lastKnownScrollY,
        this.currentScrollY,
        this.props,
        this.state,
      );

      if (action === 'fix') {
        this.handleFix();
      } else if (action === 'unfix') {
        this.handleUnfix();
      }
      if (action === 'pin') {
        this.handlePin();
      } else if (action === 'unpin') {
        this.handleUnpin();
      }
    }

    this.lastKnownScrollY = this.currentScrollY;
    this.ticking = false;
  };

  render() {
    const { children } = this.props;
    const { fixed, pinned } = this.state;
    const wrapperStyleName = cx('wrapper', {
      'wrapper--pinned': pinned && fixed,
      'wrapper--unpinned': !pinned && fixed,
      'wrapper--fixed': fixed,
    });

    return (
      <div>
        <div ref={this.refPositioner} />
        <div
          styleName={wrapperStyleName}
          ref={this.refStickyHeader}
          data-sticky-pinned={pinned}
          data-sticky-fixed={fixed}
        >
          {children}
        </div>
      </div>
    );
  }
}

AutoHideStickyHeader.propTypes = propTypes;
AutoHideStickyHeader.defaultProps = defaultProps;

export default AutoHideStickyHeader;
