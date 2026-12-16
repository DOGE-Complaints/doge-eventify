/**
 * SimpleTooltip
 */

import React from 'react';
import ReactTooltip from 'react-tooltip';
import cx from 'classnames';
import { isString } from 'lodash';

import './styles.scss';

const propTypes = {
  ...ReactTooltip.propTypes,
};

const defaultProps = {
  effect: 'solid',
  insecure: false,
  offset: {
    top: 0,
    left: 0,
  },
};

function SimpleTooltip(props) {
  const { theme, ...rest } = props;
  const place = rest.place || 'top';
  const styleName = cx('tooltip', {
    [`theme-${theme}`]: isString(theme),
    [`place-${place}`]: true,
  });
  return <ReactTooltip styleName={styleName} {...rest} />;
}

SimpleTooltip.propTypes = propTypes;
SimpleTooltip.defaultProps = defaultProps;

export default SimpleTooltip;
