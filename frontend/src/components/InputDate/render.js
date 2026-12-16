import PropTypes from 'prop-types';
import React from 'react';

import InputDate from './index';

const renderInputDate = field => {
  const { input, props } = field;
  return (
    <InputDate onChange={input.onChange} daysList={input.value} {...props} />
  );
};

renderInputDate.propTypes = {
  field: PropTypes.object,
};

export default renderInputDate;
