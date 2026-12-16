/**
 * UserMenuOverlay
 */

import PropTypes from 'prop-types';

import React from 'react';
import { findDOMNode } from 'react-dom';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { Overlay } from 'react-overlays';
import { isFunction } from 'lodash';

import { makeSelectUserOrganisersLoaded } from 'services/api/selectors';

import Menu from './Menu';
import './styles.scss';

/**
 * Wrapper
 */

function Wrapper({ style, children, arrowOffsetLeft }) {
  const arrowStyle = {
    left: arrowOffsetLeft,
  };
  return (
    <div styleName="overlay" style={style}>
      <div styleName="overlay__arrow" style={arrowStyle} />
      <div styleName="overlay__inner">{children}</div>
    </div>
  );
}

Wrapper.propTypes = {
  children: PropTypes.node.isRequired,
  arrowOffsetLeft: PropTypes.string,
  style: PropTypes.object,
};
Wrapper.defaultProps = {
  style: null,
  arrowOffsetLeft: null,
};

/**
 * Overlay
 */

function UserMenuOverlay({ show, onHide, target, container, ...props }) {
  const getTarget = () => findDOMNode(isFunction(target) ? target() : target);
  return (
    <Overlay
      show={show}
      onHide={onHide}
      container={container}
      target={getTarget}
      placement="bottom"
      rootClose
      shouldUpdatePosition
    >
      <Wrapper>
        <Menu {...props} onHide={onHide} />
      </Wrapper>
    </Overlay>
  );
}

UserMenuOverlay.propTypes = {
  ...Menu.propTypes,
  onHide: PropTypes.func.isRequired,
  target: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
  show: PropTypes.bool,
};
UserMenuOverlay.defaultProps = {
  show: false,
  target: null,
};

export default connect(
  createStructuredSelector({
    organisersLoaded: makeSelectUserOrganisersLoaded(),
  }),
)(UserMenuOverlay);
