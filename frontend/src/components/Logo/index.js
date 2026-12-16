/**
 * Logo
 */

import React from 'react';

import './styles.scss';
import logo from './logo-with-text.svg';

function Logo() {
  return (
    <a href="/events" styleName="logo">
      <img styleName="logo-img" src={logo} alt="Eventify" />
    </a>
  );
}

Logo.propTypes = {};
Logo.defaultProps = {};

export default Logo;
