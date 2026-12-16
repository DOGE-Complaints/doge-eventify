/**
 * OverlayMenuContainer for EvtSelectbox
 */

import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function OverlayMenuContainer({ children, style, target, overlayWidth }) {
  const isDoubleWidth = overlayWidth === 'x2';
  const mergedStyles = {
    ...style,
    width: isDoubleWidth ? target.clientWidth * 2 : target.clientWidth,
    left: isDoubleWidth ? target.getBoundingClientRect().x : style.left,
  };

  return (
    <div styleName="overlayMenuContainer" style={mergedStyles}>
      {children}
    </div>
  );
}

OverlayMenuContainer.propTypes = {
  children: PropTypes.node.isRequired,

  target: PropTypes.any,
  style: PropTypes.object,
  overlayWidth: PropTypes.oneOf(['initial', 'x2']),
};

OverlayMenuContainer.defaultProps = {
  target: null,
  style: null,
  overlayWidth: 'initial',
};

export default OverlayMenuContainer;
