/**
 *
 * UploadImagesContainer
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import shortId from 'shortid';
import _ from 'lodash';

import UploadImages from 'components/UploadImages';
import { uploadImages, cropOrganiserImages } from 'services/api/actions';
import { makeSelectMedia } from 'services/api/selectors';

const propTypes = {
  selectedImagesIds: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.object, PropTypes.number]),
  ),
  selectedImages: PropTypes.arrayOf(PropTypes.object),
  uploadImages: PropTypes.func.isRequired,
  onCropSave: PropTypes.func.isRequired,
  onChange: PropTypes.func.isRequired,
  onSetCover: PropTypes.func.isRequired,
  coverId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  readOnly: PropTypes.bool,
  withCrop: PropTypes.bool,
  cropProps: PropTypes.object,
};

const defaultProps = {
  selectedImagesIds: [],
  selectedImages: [],
  coverId: null,
  readOnly: false,
  withCrop: true,
  cropProps: null,
};

export class UploadImagesContainer extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      countUploadingImages: 0,
    };
  }

  handleDrop = files => {
    this.props.uploadImages(files).then(action => {
      const { selectedImagesIds } = this.props;
      const newIds = action.payload.result.map(id => ({ id }));

      this.setState({
        countUploadingImages: this.state.countUploadingImages - files.length,
      });

      this.props.onChange([...selectedImagesIds, ...newIds]);
    });
    this.setState({
      countUploadingImages: this.state.countUploadingImages + files.length,
    });
  };

  handleRemove = imgId => {
    const { onChange, selectedImagesIds, onSetCover, coverId } = this.props;
    onChange(
      selectedImagesIds.filter(
        o => (_.isNumber(o) ? o !== imgId : o.id !== imgId),
      ),
    );
    if (coverId === imgId) onSetCover(null);
  };

  render() {
    const {
      onSetCover,
      coverId,
      selectedImages,
      readOnly,
      tooltip,
      onCropSave,
      withCrop,
      cropProps,
    } = this.props;

    const elementProps = {
      onDrop: this.handleDrop,
      onRemove: this.handleRemove,
      countUploadingImages: this.state.countUploadingImages,
      onCropSave,
      coverId,
      onSetCover,
      selectedImages,
      readOnly,
      tooltip,
      withCrop,
      cropProps,
    };

    return <UploadImages {...elementProps} />;
  }
}

UploadImagesContainer.propTypes = propTypes;
UploadImagesContainer.defaultProps = defaultProps;

const selectedImagesSelector = createSelector(
  makeSelectMedia(),
  (state, props) => props.selectedImagesIds || [],
  (images, selectedImagesIds) =>
    selectedImagesIds
      .map(id => (_.isObject(id) ? images[id.id] : images[id]))
      .filter(_.isObject),
);

function mapStateToProps(state, props) {
  return {
    images: makeSelectMedia()(state),
    selectedImages: selectedImagesSelector(state, props),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    uploadImages: files => {
      const data = new FormData();
      files.forEach(file => {
        const name = shortId.generate();
        data.append(name, file, name);
      });
      return dispatch(uploadImages(data));
    },
    onCropSave: ({ id, crop }) => dispatch(cropOrganiserImages({ id, crop })),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  UploadImagesContainer,
);
