import PropTypes from 'prop-types';
import React from 'react';

import CheckboxButton from './index';

const renderCheckboxButton = field => {
  const { input, label, id, type } = field;
  return <CheckboxButton {...input} id={id} label={label} type={type} />;
};

renderCheckboxButton.propTypes = {
  field: PropTypes.object,
};

renderCheckboxButton.defaultProps = {
  field: {},
};

export default renderCheckboxButton;
