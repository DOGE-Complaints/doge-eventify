import PropTypes from 'prop-types';
import React from 'react';

import Select from './index';

const renderSelect = props => {
  const { input, meta, forceComplexValue, ...restProps } = props;
  const value = input.value;

  const selectProps = {
    ...restProps,
    onChange: val => {
      input.onChange(val);
    },
    onBlur: () => {
      input.onBlur(input.value);
    },
    invalid: meta.touched && meta.invalid,
    error: meta.error,
    name: input.name,
    value,
    simpleValue: !forceComplexValue,
  };

  return <Select {...selectProps} />;
};

renderSelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
  forceComplexValue: PropTypes.bool,
};

renderSelect.defaultProps = {
  forceComplexValue: false,
};

export default renderSelect;
