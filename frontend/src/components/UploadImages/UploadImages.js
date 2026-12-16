/**
 * UploadImages
 */

import PropTypes from 'prop-types';

import React from 'react';
import Dropzone from 'react-dropzone';
import classNames from 'classnames';
import shortid from 'shortid';
import _, { noop } from 'lodash';
import { FormattedMessage } from 'react-intl';

import { ImagesCropModal } from 'components/ImagesCrop';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Icon from 'components/Icon';
import NoCoverAlert from 'components/NoCoverAlert';
import Spinner from 'core/components/Spinner';
import messages from './messages';
import './styles.scss';

const propTypes = {
  onCropSave: PropTypes.func,
  onRemove: PropTypes.func,
  onDrop: PropTypes.func,
  onSetCover: PropTypes.func,
  multiple: PropTypes.bool,
  coverId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  selectedImages: PropTypes.array,
  readOnly: PropTypes.bool,
  countUploadingImages: PropTypes.number,
  withCrop: PropTypes.bool,
  cropProps: PropTypes.object,
};

const defaultProps = {
  onCropSave: noop,
  onRemove: noop,
  onDrop: noop,
  multiple: true,
  selectedImages: [],
  onSetCover: null,
  coverId: null,
  readOnly: false,
  countUploadingImages: 0,
  withCrop: true,
  cropProps: null,
};

class UploadImages extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      dragLevel: 0,
      showCropModal: false,
      busy: [],
    };
  }

  onDragEnter = () => {
    if (this.props.readOnly) return;
    const dragLevel = this.state.dragLevel + 1;

    this.setState({ dragLevel });
  };

  onDragLeave = () => {
    if (this.props.readOnly) return;
    const dragLevel = this.state.dragLevel - 1;

    this.setState({ dragLevel });
  };

  onSetCover = e => {
    if (this.props.readOnly) return;
    const imgId = Number(e.currentTarget.value);
    const { onSetCover, withCrop } = this.props;
    if (onSetCover) {
      onSetCover(imgId);
      if (withCrop) {
        this.handleShowModal(imgId);
      }
    }
  };

  handleDropOrClick = acceptedFiles => {
    if (this.props.readOnly) return;
    const { onDrop } = this.props;
    onDrop(acceptedFiles);
    this.setState({ dragLevel: 0 });
  };

  handleShowModal = (imgId = null) => {
    this.setState({
      showCropModal: true,
      activeCropImgId: imgId,
    });
  };

  handleHideModal = () => {
    this.setState({
      showCropModal: false,
      activeCropImgId: null,
    });
  };

  handleCropSave = ({ id, cropData }) => {
    this.setState({
      busy: _.concat(this.state.busy, id),
    });

    const crop = _.mapValues(
      cropData,
      cropParams => _.mapKeys(cropParams, (v, key) => key.slice(0, 1)), // width -> w, height -> h
    );

    this.props.onCropSave({ id, crop }).then(() => {
      this.setState(prevState => ({
        busy: _.filter(prevState.prevState, ['id', id]),
      }));
    });

    this.handleHideModal();
  };

  renderPreviews() {
    const {
      onRemove,
      selectedImages,
      coverId,
      readOnly,
      countUploadingImages,
    } = this.props;
    const { busy } = this.state;
    return (
      <div styleName="previews-container">
        <Row>
          {selectedImages.map(img => {
            const isCover = img.id === coverId;
            const isBusy = busy.includes(img.id);
            const previewStyleName = classNames('preview', {
              'preview--busy': isBusy,
            });
            const previewImageStyleName = classNames('preview-image', {
              'is-cover': isCover,
            });
            const makeCoverStyleName = classNames('make-cover-btn', {
              'make-cover-btn--hidden': false,
            });
            const imgUrl = _.get(img, ['links', 'card', 'md'], null);
            const imgThumbUrl = _.get(img, ['links', 'thumb', 'sm'], img.url);
            const finalImgUrl = imgUrl || imgThumbUrl;

            return (
              <Col xs={6} md={4} key={img.id}>
                <div styleName={previewStyleName}>
                  <div
                    styleName={previewImageStyleName}
                    style={{ backgroundImage: `url("${finalImgUrl}")` }}
                  />
                  {!readOnly &&
                    onRemove && (
                      <button
                        type="button"
                        styleName="remove-btn"
                        onClick={() => {
                          onRemove(img.id);
                        }}
                      >
                        <Icon
                          name="cross-bold"
                          fontSize="inherit"
                          color="inherit"
                        />
                      </button>
                    )}
                  {!readOnly && (
                    <button
                      type="button"
                      value={img.id}
                      styleName={makeCoverStyleName}
                      onClick={this.onSetCover}
                    >
                      {isCover ? (
                        <FormattedMessage {...messages.changeCoverButton} />
                      ) : (
                        <FormattedMessage {...messages.makeCoverButton} />
                      )}
                    </button>
                  )}
                  {isBusy && (
                    <div styleName="preview__busy">
                      <Spinner
                        styleName="preview__busy__spinner"
                        theme="tail"
                      />
                    </div>
                  )}
                </div>
              </Col>
            );
          })}
          {_.range(countUploadingImages).map(() => (
            <Col xs={6} md={4} key={shortid.generate()}>
              <div styleName="preview">
                <div styleName="preview__loader">
                  <div styleName="preview__loader__spinner">
                    <Spinner theme="tail" />
                  </div>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    );
  }

  renderZone() {
    const { multiple, selectedImages, countUploadingImages } = this.props;
    const hasAnyPreview = selectedImages.length > 0 || countUploadingImages > 0;
    const styleName = classNames('upload-zone-container', {
      'upload-zone-container--hidden': hasAnyPreview,
      'upload-zone-container--overlay':
        hasAnyPreview && this.state.dragLevel > 0,
    });
    const zoneStyleName = classNames('upload-zone', {
      'upload-zone--hover': this.state.dragLevel > 0,
    });
    return (
      <div styleName={styleName}>
        <Dropzone
          onDrop={this.handleDropOrClick}
          accept="image/*"
          styleName={zoneStyleName}
          multiple={multiple}
          ref={node => {
            this.dropzone = node;
          }}
        >
          <div styleName="upload-zone-title">
            <FormattedMessage {...messages.zoneText} />
          </div>
        </Dropzone>
      </div>
    );
  }

  renderCrop() {
    const { selectedImages, coverId, cropProps } = this.props;
    const { activeCropImgId } = this.state;
    const cropImageId = activeCropImgId || coverId;
    const cropImage = _.find(selectedImages, ['id', cropImageId]);
    const cropImageSrc = _.get(cropImage, 'url', '');
    const cropImageWidth = _.get(cropImage, 'width', null);
    const cropImageHeight = _.get(cropImage, 'height', null);
    const cropImageCropFromApi = _.get(cropImage, [
      'customProperties',
      'manipulations',
    ]);

    let cropInitialValue;
    if (_.isObject(cropImageCropFromApi)) {
      cropInitialValue = _.mapValues(cropImageCropFromApi, crop =>
        _.mapKeys(crop, (v, key) => {
          switch (key) {
            case 'w':
              return 'width';
            case 'h':
              return 'height';
            default:
              return key;
          }
        }),
      );
    }

    return (
      <ImagesCropModal
        {...cropProps}
        id={coverId}
        src={cropImageSrc}
        imgWidth={cropImageWidth}
        imgHeight={cropImageHeight}
        initialValue={cropInitialValue}
        hideModal={this.handleHideModal}
        onSave={this.handleCropSave}
        show={this.state.showCropModal}
      />
    );
  }

  render() {
    const {
      selectedImages,
      countUploadingImages,
      readOnly,
      withCrop,
      coverId,
      cropProps,
    } = this.props;
    const notCroped = !_.isNumber(coverId);
    const hasAnyPreview = selectedImages.length > 0 || countUploadingImages > 0;

    return (
      <div styleName="main-container">
        {notCroped && <NoCoverAlert pageName={cropProps.pageName} />}
        <div
          styleName="content"
          onDragEnter={this.onDragEnter}
          onDragLeave={this.onDragLeave}
        >
          {this.renderZone()}

          {hasAnyPreview && this.renderPreviews()}
        </div>

        <Button
          type="success"
          styleName="add-photos-btn"
          onClick={() => {
            this.dropzone.open();
          }}
          disabled={readOnly}
          data-upload-img-btn
        >
          <FormattedMessage {...messages.AddPhotosButton} />
        </Button>

        {withCrop && this.renderCrop()}
      </div>
    );
  }
}

UploadImages.propTypes = propTypes;
UploadImages.defaultProps = defaultProps;

export default UploadImages;
