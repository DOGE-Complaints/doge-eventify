/**
 *
 * MobileCheckboxIcon
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  checked: PropTypes.bool,
};

const defaultProps = {
  checked: false,
};

function MobileCheckboxIcon({ checked }) {
  const styleName = cx('checkbox-icon', {
    'checkbox-icon--checked': checked,
  });

  return (
    <span styleName={styleName}>
      <svg width="24px" height="24px" viewBox="0 0 24 24">
        <g fill="none" fillRule="evenodd">
          <rect
            x="0"
            y="0"
            width="24"
            height="24"
            rx="2"
            fill="currentColor"
            fillRule="evenodd"
          />
          <rect
            stroke="#169688"
            strokeWidth="1"
            x="0.5"
            y="0.5"
            width="23"
            height="23"
            rx="2"
          />
          <path
            styleName="checkbox-icon__daw"
            d="M4 12l5.33333 2.66667 9.33334-9.33334H20L9.33333 20 4 12z"
            fill="#fff"
          />
        </g>
      </svg>
    </span>
  );
}

MobileCheckboxIcon.propTypes = propTypes;
MobileCheckboxIcon.defaultProps = defaultProps;

export default MobileCheckboxIcon;
