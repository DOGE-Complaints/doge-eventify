import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function TableHeader({ children }) {
  return <div styleName="header">{children}</div>;
}

TableHeader.propTypes = {
  children: PropTypes.node.isRequired,
};

export default TableHeader;
