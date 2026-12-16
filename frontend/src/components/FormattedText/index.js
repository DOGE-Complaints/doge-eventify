/**
 * FormattedText
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
  wrapperTag: PropTypes.string,
  color: PropTypes.string,
  transform: PropTypes.oneOf(['none', 'uppercase', 'lowercase', 'capitalize']),
  horizontalPaddings: PropTypes.oneOf(['none', 'tiny', 'small', 'medium']),
  verticalPaddings: PropTypes.oneOf(['none', 'tiny', 'small', 'medium']),
};

const defaultProps = {
  wrapperTag: 'span',
  color: 'gray-dark',
  transform: 'none',
  horizontalPaddings: 'none',
  verticalPaddings: 'none',
};

function FormattedText(props) {
  const {
    wrapperTag: Wrapper,
    children,
    color,
    transform,
    horizontalPaddings,
    verticalPaddings,
  } = props;

  const styleName = cx('wrapper', `color-${color}`, {
    transform: transform !== 'none',
    [`horizontal-paddings-${horizontalPaddings}`]:
      horizontalPaddings !== 'none',
    [`vertical-paddings-${verticalPaddings}`]: verticalPaddings !== 'none',
  });

  return <Wrapper styleName={styleName}>{children}</Wrapper>;
}

FormattedText.propTypes = propTypes;
FormattedText.defaultProps = defaultProps;

export default FormattedText;
