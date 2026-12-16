import React from 'react';

import InputCode from './index';

export default field => {
  const {
    input,
    onComplete,
    meta: { touched, invalid, active },
    ...rest
  } = field;
  const isInvalid = touched && invalid && !active;
  const handleComplete = value => {
    input.onChange(value);
    onComplete(value);
  };

  return (
    <InputCode
      {...rest}
      {...input}
      invalid={isInvalid}
      onComplete={handleComplete}
    />
  );
};
