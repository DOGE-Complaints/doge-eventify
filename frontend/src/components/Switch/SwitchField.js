import PropTypes from 'prop-types';
import React from 'react';

import Switch from './Switch';

function SwitchField({ input, meta, ...props }) {
  const switchProps = {
    ...input,
    ...props,
    invalid: meta.touched && meta.invalid,
  };

  return <Switch {...switchProps} />;
}

SwitchField.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
};

export default SwitchField;
