import PropTypes from 'prop-types';
import React from 'react';
import _ from 'lodash';

import InputText from 'components/InputText';
import FieldError from 'components/FieldError';

const renderInputText = ({
  input,
  meta,
  wrapperClassName,
  forceShowError,
  ...props
}) => {
  const componentProps = {
    ...input,
    ...props,
    invalid: forceShowError ? true : meta.touched && meta.invalid,
    valid: meta.valid,
    error: meta.error,
  };

  const wrapperProps = {};
  if (meta.touched && meta.invalid && meta.error) {
    wrapperProps['data-validation-error'] = true;
  }

  return (
    <div className={wrapperClassName} {...wrapperProps}>
      <InputText {...componentProps} />

      {componentProps.invalid &&
        _.isObject(componentProps.error) && (
          <FieldError>{meta.error}</FieldError>
        )}
    </div>
  );
};

renderInputText.propTypes = {
  input: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,

  props: PropTypes.object,
  wrapperClassName: PropTypes.string,
  forceShowError: PropTypes.bool,
};
renderInputText.defaultProps = {
  props: null,
  wrapperClassName: null,
  forceShowError: false,
};

export default renderInputText;
