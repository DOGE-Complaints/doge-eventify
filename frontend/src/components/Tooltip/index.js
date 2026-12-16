import React from 'react';

/**
 * Tooltip
 */

import PropTypes from 'prop-types';

import RCTooltip from 'rc-tooltip';
import cx from 'classnames';

import styles from './styles.scss';

class Tooltip extends React.Component {
  render() {
    const {
      type,
      size,
      children,
      noWrap,
      showTooltip,
      ...restProps
    } = this.props;
    // const overlayClassName = [styles[`overlay-${type}`], styles[`overlay-${size}`]].join(' ');
    const overlayClassName = cx(
      styles[`overlay-${type}`],
      styles[`overlay-${size}`],
      {
        [styles['overlay-nowrap']]: noWrap,
      },
    );
    if (!showTooltip) return children;
    return (
      <RCTooltip
        {...restProps}
        overlayClassName={overlayClassName}
        prefixCls="eventify-tooltip"
        align={{
          offset: [0, 0],
        }}
      >
        {children}
      </RCTooltip>
    );
  }
}

Tooltip.propTypes = {
  children: PropTypes.any,
  type: PropTypes.oneOf(['light', 'dark']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  noWrap: PropTypes.bool,
  showTooltip: PropTypes.bool,
};

Tooltip.defaultProps = {
  placement: 'top',
  mouseLeaveDelay: 0,
  type: 'light',
  size: 'medium',
  noWrap: false,
  showTooltip: true,
};

export default Tooltip;
