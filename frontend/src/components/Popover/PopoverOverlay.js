/**
 * PopoverOverlay
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import './styles.scss';

function PopoverOverlay({
  children,
  placement,
  className,
  style,
  align,
  noPaddings,
  show,
  hide,
}) {
  const innerStyleName = cx('overlay-inner', {
    'overlay-inner--no-paddings': noPaddings,
  });
  return (
    <div
      styleName={`overlay overlay--${placement} overlay--align-${align}`}
      className={className}
      style={style}
    >
      <div styleName={innerStyleName}>{children({ show, hide })}</div>
    </div>
  );
}

PopoverOverlay.propTypes = {
  children: PropTypes.func.isRequired,
  placement: PropTypes.oneOf(['top', 'right', 'bottom', 'left']),
  style: PropTypes.object,
  className: PropTypes.string,
  show: PropTypes.func,
  hide: PropTypes.func,
  align: PropTypes.oneOf(['left', 'right']),
  noPaddings: PropTypes.bool,
};

export default PopoverOverlay;
