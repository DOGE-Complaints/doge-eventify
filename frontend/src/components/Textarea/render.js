import PropTypes from 'prop-types';
import React from 'react';

import Textarea from './index';

const renderTextarea = ({ input, meta, ...props }) => {
  const { value, onChange, onFocus, onBlur, name } = input;
  const componentProps = {
    ...props,
    name,
    onChange,
    onFocus,
    onBlur,
    value,
    invalid: meta.touched && meta.invalid,
    valid: meta.touched && meta.valid,
  };

  return <Textarea {...componentProps} />;
};

renderTextarea.propTypes = {
  input: PropTypes.object,
  meta: PropTypes.object,
  props: PropTypes.object,
};

renderTextarea.defaultProps = {
  input: null,
  meta: null,
  props: null,
};

export default renderTextarea;
