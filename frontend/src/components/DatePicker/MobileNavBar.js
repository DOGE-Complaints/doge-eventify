import React from 'react';
import { NavbarPropTypes } from 'react-day-picker';

import './styles.scss';

function MobileNavbar({ onPreviousClick, onNextClick, className }) {
  return (
    <div styleName="mobile-navbar" className={className}>
      <button
        type="button"
        styleName="mobile-navbar__btn"
        onClick={() => onPreviousClick()}
      >
        <svg width="32" height="18">
          <path
            d="M16 .02l-.015-.016-16.02 16.02 1.97 1.972L16 3.93l14.064 14.065 1.971-1.972L16.015.004 16 .02z"
            fill="#169688"
            fillRule="evenodd"
          />
        </svg>
      </button>

      <button
        type="button"
        styleName="mobile-navbar__btn"
        onClick={() => onNextClick()}
      >
        <svg width="32" height="18">
          <path
            d="M16 17.98l-.015.016-16.02-16.02L1.935.004 16 14.07 30.064.004l1.971 1.972-16.02 16.02L16 17.98z"
            fill="#169688"
            fillRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}

MobileNavbar.propTypes = NavbarPropTypes;

export default MobileNavbar;
