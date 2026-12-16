import PropTypes from 'prop-types';
import React from 'react';
import { isArray, isString, noop } from 'lodash';
import { Field } from 'redux-form';
import InputDate from 'components/InputDate';
import FieldError from 'components/FieldError';

const renderDatepicker = ({ input, meta, disabled }) => {
  const { invalid, touched, error } = meta;
  const onClear = () => {
    if (!disabled) onChange([]);
  };
  const onChange = disabled ? noop : input.onChange;
  const daysList = isArray(input.value) ? input.value : [];

  return (
    <div>
      <InputDate
        {...input}
        onChange={disabled ? () => {} : onChange}
        onClear={onClear}
        daysList={daysList}
        disabled={disabled}
        readOnly={disabled}
        enableOutsideDays
        disabledDays={false}
      />
      {invalid && touched && error && <FieldError>{error}</FieldError>}
    </div>
  );
};

function Days({ name, ...restProps }) {
  return <Field {...restProps} component={renderDatepicker} name={name} />;
}

Days.propTypes = {
  name: PropTypes.string.isRequired,
};

Days.defaultProps = {};

export default Days;
