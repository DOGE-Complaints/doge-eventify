import PropTypes from 'prop-types';
import React from 'react';

import Checkbox from './index';

const renderCheckbox = field => {
  const { input, label, id, ...restProps } = field;
  const checked = Boolean(input.value);
  return (
    <Checkbox
      {...restProps}
      {...input}
      checked={checked}
      id={id}
      label={label}
    />
  );
};

renderCheckbox.propTypes = {
  field: PropTypes.object,
};

renderCheckbox.defaultProps = {
  field: {},
};

export default renderCheckbox;
