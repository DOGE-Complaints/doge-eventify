/**
 * FieldErrorMessage
 */

import React from 'react';
import PropTypes from 'prop-types';

import './styles.scss';

function FieldError({ children, className, style }) {
  return (
    <div
      styleName="message"
      className={className}
      style={style}
      data-validation-error
    >
      {React.isValidElement(children) ? children : null}
    </div>
  );
}

FieldError.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  style: PropTypes.object,
};
FieldError.defaultProps = {
  children: null,
  className: null,
  style: null,
};

export default FieldError;
