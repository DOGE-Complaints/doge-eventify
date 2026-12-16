import PropTypes from 'prop-types';
import React from 'react';
import { isString } from 'lodash';
import FieldError from 'components/FieldError';

const renderFieldError = ({ meta: { invalid, touched, error } }) =>
  invalid && touched && error ? <FieldError>{error}</FieldError> : null;

renderFieldError.propTypes = {
  meta: PropTypes.object,
};

export default renderFieldError;
