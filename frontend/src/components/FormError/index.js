/**
 * FormError
 */

import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function FormError({ children, style, className }) {
  return (
    <div styleName="error" className={className} style={style}>
      {children}
    </div>
  );
}

FormError.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  style: PropTypes.object,
};

FormError.defaultProps = {
  children: null,
  className: null,
  style: null,
};

export default FormError;
