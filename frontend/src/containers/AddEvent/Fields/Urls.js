import PropTypes from 'prop-types';
import React from 'react';
import { Field } from 'redux-form';

import UrlsEditableList from 'containers/UrlsEditableList';

const renderUrlsSelect = props => {
  const { input, meta, disabled, ...restProps } = props;
  const value = input.value || [];
  const selectProps = {
    ...restProps,
    onChange: input.onChange,
    checked: value,
    invalid: meta.touched && meta.invalid,
    disabled,
  };

  return <UrlsEditableList {...selectProps} />;
};

renderUrlsSelect.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
};

function Urls({ name, ...restProps }) {
  return (
    <Field
      {...restProps}
      type="select-multiple"
      name={name}
      component={renderUrlsSelect}
    />
  );
}

Urls.propTypes = {
  name: PropTypes.string,
};

Urls.defaultProps = {
  name: 'urls',
};

export default Urls;
