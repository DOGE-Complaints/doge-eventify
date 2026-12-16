/**
 * LightTooltip
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';
import { Overlay } from 'react-overlays';
import _ from 'lodash';

import './styles.scss';

/**
 * Tooltip element
 */

function Tooltip(props) {
  const {
    children,
    style,
    arrowOffsetLeft,
    placement,
    container,
    smallPaddings,
    className,
    desktopOnly,
  } = props;

  let width;
  if (container && _.isElement(container) && document) {
    const containerRect = container.getBoundingClientRect();
    const documentElementRect = document.documentElement.getBoundingClientRect();
    if (placement === 'left') {
      width = containerRect.left - 16;
    } else if (placement === 'right') {
      width = documentElementRect.right - containerRect.right - 16;
    }
  }

  const tooltipStyle = {
    ...style,
    width,
  };
  const styleName = cx('tooltip', {
    [`tooltip--${placement}`]: true,
    'tooltip--small-padding': smallPaddings,
    'tooltip--desktop-only': desktopOnly,
  });

  const arrowStyle = {
    top: 12,
    left: arrowOffsetLeft,
  };

  const arrowStyleName = cx('tooltip__arrow', {
    'tooltip__arrow--bottom': placement === 'top',
    'tooltip__arrow--left': placement === 'right',
    'tooltip__arrow--top': placement === 'bottom',
    'tooltip__arrow--right': placement === 'left',
  });

  return (
    <div styleName={styleName} className={className} style={tooltipStyle}>
      <div styleName="tooltip__inner">
        <div styleName="tooltip__content">{children}</div>
        <div styleName={arrowStyleName} style={arrowStyle} />
      </div>
    </div>
  );
}

Tooltip.propTypes = {
  children: PropTypes.node.isRequired,

  container: PropTypes.object,
  style: PropTypes.object,
  arrowOffsetLeft: PropTypes.string,
  arrowOffsetTop: PropTypes.string,
  placement: PropTypes.oneOf(['top', 'right', 'bottom', 'left']),
  smallPaddings: PropTypes.bool,
  className: PropTypes.string,
  desktopOnly: PropTypes.bool,
};

Tooltip.defaultProps = {
  container: null,
  style: null,
  arrowOffsetLeft: null,
  arrowOffsetTop: null,
  placement: 'top',
  smallPaddings: false,
  className: '',
  desktopOnly: true,
};

/**
 * Tooltip (overlay + tooltip element)
 */

function LightTooltip({
  children,
  smallPaddings,
  className,
  desktopOnly,
  ...props
}) {
  return (
    <Overlay {...props} shouldUpdatePosition>
      <Tooltip
        container={props.container}
        smallPaddings={smallPaddings}
        className={className}
        desktopOnly={desktopOnly}
      >
        {children}
      </Tooltip>
    </Overlay>
  );
}

LightTooltip.propTypes = {
  ...Overlay.propTypes,

  children: PropTypes.node.isRequired,
  smallPaddings: PropTypes.bool,
  className: PropTypes.string,
};

LightTooltip.defaultProps = {
  smallPaddings: false,
  className: '',
};

export default LightTooltip;
