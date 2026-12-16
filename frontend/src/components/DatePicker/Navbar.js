import React from 'react';
import { NavbarPropTypes } from 'react-day-picker';
import cx from 'classnames';

import Icon from 'components/Icon';
import styles from './styles.scss';

function Navbar({ onPreviousClick, onNextClick, className }) {
  return (
    <div className={className}>
      <Icon
        source="fa"
        name="angle-left"
        // styleName="month-control-arrow month-control-arrow-prev"
        containerClassName={cx(
          styles['month-control-arrow'],
          styles['month-control-arrow-prev'],
        )}
        onClick={() => onPreviousClick()}
        button
      />
      <Icon
        source="fa"
        name="angle-right"
        // styleName="month-control-arrow month-control-arrow-next"
        containerClassName={cx(
          styles['month-control-arrow'],
          styles['month-control-arrow-next'],
        )}
        onClick={() => onNextClick()}
        button
      />
    </div>
  );
}

Navbar.propTypes = NavbarPropTypes;

export default Navbar;
