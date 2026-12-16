/**
 * Heading
 */

import PropTypes from 'prop-types';

import React from 'react';
import classNames from 'classnames';

import './styles.scss';

function Heading(props) {
  const { children, align, color, uppercase, weight, className } = props;

  const level = props.level < 6 ? props.level : 5;

  const styleName = classNames(
    'heading',
    `level-${level}`,
    `align-${align}`,
    `color-${color}`,
    `fw-${weight}`,
    { uppercase },
  );

  const Component = props.tagName;

  return (
    <Component styleName={styleName} className={className}>
      {children}
    </Component>
  );
}

Heading.propTypes = {
  children: PropTypes.oneOfType([PropTypes.string, PropTypes.element])
    .isRequired,
  tagName: PropTypes.oneOf(['div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5']),
  level: PropTypes.number,
  align: PropTypes.oneOf(['left', 'center', 'right']),
  color: PropTypes.oneOf(['black', 'green', 'purple', 'orange']),
  weight: PropTypes.oneOf(['regular', 'semibold', 'bold']),
  uppercase: PropTypes.bool,
  className: PropTypes.string,
};

Heading.defaultProps = {
  tagName: 'div',
  level: 1,
  align: 'left',
  color: 'black',
  uppercase: false,
  weight: 'semibold',
  className: '',
};

export default Heading;
