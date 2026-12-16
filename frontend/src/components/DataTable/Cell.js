import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function Cell({ styles, children, className }) {
  return (
    <div styleName="cell" className={className} style={styles}>
      <div styleName="cell__inner">{children}</div>
    </div>
  );
}

Cell.propTypes = {
  children: PropTypes.node,
  styles: PropTypes.object,
  className: PropTypes.string,
};

Cell.defaultProps = {
  children: '',
  styles: {},
  className: null,
};

export default Cell;
