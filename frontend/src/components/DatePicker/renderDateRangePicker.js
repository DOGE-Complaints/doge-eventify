import PropTypes from 'prop-types';
import React from 'react';
import Immutable from 'seamless-immutable';

import DateRangePicker from './DateRangePicker';

const renderDateRangePicker = ({ input, ...restProps }) => {
  const { onChange, ...restInputProps } = input;
  const value = input.value || Immutable({});
  return (
    <DateRangePicker
      {...restProps}
      {...restInputProps}
      onChange={data => {
        onChange(Immutable.merge(value, data));
      }}
      from={value.from}
      to={value.to}
    />
  );
};

renderDateRangePicker.propTypes = {
  input: PropTypes.object.isRequired,
};

renderDateRangePicker.defaultProps = {};

export default renderDateRangePicker;
