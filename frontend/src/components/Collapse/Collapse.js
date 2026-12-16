/**
 * Collapse
 */

import PropTypes from 'prop-types';

import React from 'react';
import { noop } from 'lodash';
import { presets } from 'react-motion';
import { Collapse as CollapseMotion, UnmountClosed } from 'react-collapse';

function Collapse(props) {
  const {
    isOpened,
    springConfig,
    forceInitialAnimation,
    hasNestedCollapse,
    fixedHeight,
    style,
    onRender,
    onRest,
    onMeasure,
    children,
    unmountClosed,
    className,
  } = props;

  let collapseStyle = style;
  if (!process.browser && isOpened) {
    collapseStyle = {
      ...style,
      height: 'auto',
    };
  }

  const collapseProps = {
    isOpened,
    springConfig,
    forceInitialAnimation,
    hasNestedCollapse,
    fixedHeight,
    style: collapseStyle,
    onRender,
    onRest,
    onMeasure,
    className,
  };

  const Component = unmountClosed ? UnmountClosed : CollapseMotion;

  return <Component {...collapseProps}>{children}</Component>;
}

Collapse.propTypes = {
  isOpened: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,

  springConfig: PropTypes.objectOf(PropTypes.number),
  forceInitialAnimation: PropTypes.bool,
  hasNestedCollapse: PropTypes.bool,
  fixedHeight: PropTypes.number,
  style: PropTypes.object,
  onRender: PropTypes.func,
  onRest: PropTypes.func,
  onMeasure: PropTypes.func,
  unmountClosed: PropTypes.bool,
  className: PropTypes.string,
};

Collapse.defaultProps = {
  isOpened: true,
  springConfig: presets.gentle,
  forceInitialAnimation: false,
  hasNestedCollapse: false,
  fixedHeight: -1,
  style: null,
  onRender: noop,
  onRest: noop,
  onMeasure: noop,
  unmountClosed: false,
  className: null,
};

export default Collapse;
