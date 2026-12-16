import PropTypes from 'prop-types';
import React from 'react';
import { Field } from 'redux-form';

import EventFormatOptionsField from 'components/EventFormatOptionsField';

function Format({ name, meta }) {
  return <Field name={name} type="text" component={EventFormatOptionsField} />;
}

Format.propTypes = {
  name: PropTypes.string,
};

Format.defaultProps = {
  name: 'format',
};

export default Format;
