/**
 *
 * UploadImagesField
 */

import PropTypes from 'prop-types';

import React from 'react';

import UploadImagesContainer from './UploadImages';

const propTypes = {
  input: PropTypes.object.isRequired,
  onSetCover: PropTypes.func.isRequired,
  coverId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

const defaultProps = {
  coverId: null,
};

export class UploadImagesField extends React.PureComponent {
  handleChange = (...args) => {
    const { input } = this.props;
    input.onChange(...args);
    input.onBlur();
  };

  render() {
    const { input, ...rest } = this.props;
    const selectedIds = input.value ? input.value : [];
    return (
      <UploadImagesContainer
        {...rest}
        selectedImagesIds={selectedIds}
        onChange={this.handleChange}
      />
    );
  }
}

UploadImagesField.propTypes = propTypes;
UploadImagesField.defaultProps = defaultProps;

export default UploadImagesField;
