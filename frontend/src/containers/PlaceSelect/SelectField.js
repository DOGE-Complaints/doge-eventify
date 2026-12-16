/**
 *
 * SelectField
 */

import PropTypes from 'prop-types';

import React from 'react';
import Select from './Select';

const propTypes = {
  input: PropTypes.object.isRequired,
};
const defaultProps = {};

function SelectField({ input, ...restProps }) {
  const value = input.value || null;
  const onChange = (v = null) => {
    input.onChange(v);
  };
  return <Select {...restProps} value={value} onChange={onChange} clearable />;
}

SelectField.propTypes = propTypes;
SelectField.defaultProps = defaultProps;

export default SelectField;
