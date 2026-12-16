import PropTypes from 'prop-types';
import React from 'react';
import Immutable from 'seamless-immutable';
import { Field } from 'redux-form';
import FieldError from 'components/FieldError';

import InputDateRange from 'components/InputDate/InputDateRange';

const renderDatepicker = ({ input, meta, disabled, ...restProps }) => {
  const { onChange, ...restInputProps } = input;
  const value = input.value || Immutable.from({});
  const { invalid, touched, error } = meta;
  return (
    <div>
      <InputDateRange
        {...restProps}
        {...restInputProps}
        onChange={data => {
          if (!disabled) onChange(Immutable.merge(value, Immutable.from(data)));
        }}
        onClear={() => {
          if (!disabled) input.onChange({ from: null, to: null });
        }}
        from={value.from}
        to={value.to}
        disabled={disabled}
        enableOutsideDays
      />
      {invalid && touched && error && <FieldError>{error}</FieldError>}
    </div>
  );
};

function DateRange({ name, ...restProps }) {
  return <Field {...restProps} component={renderDatepicker} name={name} />;
}

DateRange.propTypes = {
  name: PropTypes.string,
};

DateRange.defaultProps = {
  name: 'dateRange',
};

export default DateRange;
