import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function Row({ children }) {
  return <div styleName="row">{children}</div>;
}

Row.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Row;
