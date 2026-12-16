/**
 * MobileFilterScreen
 */

import React from 'react';
import PropTypes from 'prop-types';

import '../styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
};

function MobileFilterScreen({ children }) {
  return <div styleName="screen">{children}</div>;
}

MobileFilterScreen.propTypes = propTypes;

export default MobileFilterScreen;
