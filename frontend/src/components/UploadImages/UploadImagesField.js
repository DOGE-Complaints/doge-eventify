import PropTypes from 'prop-types';
import React from 'react';

import UploadImages from './UploadImages';

const UploadImagesField = ({ input, ...restProps }) => {
  const value = input.value || [];
  const onRemove = index => input.onChange(value.filter((f, i) => i !== index));
  return (
    <UploadImages
      {...restProps}
      files={value}
      onChange={input.onChange}
      onBlur={input.onBlur}
      onRemove={onRemove}
    />
  );
};

UploadImagesField.propTypes = {
  input: PropTypes.object.isRequired,
};

export default UploadImagesField;
