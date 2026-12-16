/**
 *
 * Hamburger
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  onClick: PropTypes.func.isRequired,

  active: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
};
const defaultProps = {
  active: false,
  className: null,
  style: null,
};

function Hamburger({ onClick, active, className, style }) {
  const styleName = cx('hamburger', {
    'hamburger--active': active,
  });

  return (
    <button
      type="button"
      styleName={styleName}
      className={className}
      onClick={onClick}
      style={style}
      aria-label="Navigation"
    >
      <span styleName="hamburger-box">
        <span styleName="hamburger-inner" />
      </span>
    </button>
  );
}

Hamburger.propTypes = propTypes;
Hamburger.defaultProps = defaultProps;

export default Hamburger;
