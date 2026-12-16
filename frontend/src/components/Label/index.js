/**
 * Label
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';
import { isObject } from 'lodash';
import shortId from 'shortid';

import SimpleTooltip from 'components/SimpleTooltip';

import './styles.scss';

function Label(props) {
  const {
    tagName,
    htmlFor,
    position,
    fontWeight,
    className,
    children,
    withStar,
    tooltip,
    doubleOffset,
  } = props;

  const Component = htmlFor ? 'label' : tagName;
  const styleName = cx('label', {
    'label--top': position === 'top',
    'label--right': position === 'right',
    'label--bottom': position === 'bottom',
    'label--left': position === 'left',
    'label--fw-normal': fontWeight === 'normal',
    'label--fw-medium': fontWeight === 'medium',
    'label--double-offset': doubleOffset,
  });
  const componentProps = {
    className,
    htmlFor,
  };

  const tooltipId = isObject(tooltip) ? shortId.generate() : null;

  return (
    <Component styleName={styleName} {...componentProps}>
      {children}
      {withStar && <span styleName="star"> *</span>}
      {isObject(tooltip) && (
        <span styleName="tooltip-trigger" data-for={tooltipId} data-tip>
          <span styleName="tooltip-trigger__icon">?</span>
        </span>
      )}
      {isObject(tooltip) && (
        <SimpleTooltip {...tooltip} id={tooltipId} multiline>
          {tooltip.content}
        </SimpleTooltip>
      )}
    </Component>
  );
}

Label.propTypes = {
  tagName: PropTypes.string,
  position: PropTypes.oneOf(['top', 'right', 'bottom', 'left']),
  fontWeight: PropTypes.oneOf(['normal', 'medium']),
  className: PropTypes.string,
  htmlFor: PropTypes.string,
  children: PropTypes.node.isRequired,
  withStar: PropTypes.bool,
  doubleOffset: PropTypes.bool,
  tooltip: PropTypes.object,
};

Label.defaultProps = {
  tagName: 'span',
  position: 'top',
  fontWeight: 'medium',
  className: '',
  htmlFor: '',
  withStar: false,
  doubleOffset: false,
  tooltip: null,
};

export default Label;
