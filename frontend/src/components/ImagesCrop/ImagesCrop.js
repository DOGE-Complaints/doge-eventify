/**
 * ImagesCrop
 */

import PropTypes from 'prop-types';

import React from 'react';
import ReactCrop from 'react-image-crop';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import Preview from './PreviewCrop';
import './styles.scss';

const cropVariantShape = PropTypes.shape({
  name: PropTypes.string.isRequired,
  aspectX: PropTypes.number,
  aspectY: PropTypes.number,
  tooltipSrc: PropTypes.string,
  tooltipWidth: PropTypes.number,
  tooltipHeight: PropTypes.number,
  captionIntl: messageShape,
  previewStyle: PropTypes.object,
});

const propTypes = {
  ...ReactCrop.propTypes,

  onChange: PropTypes.func.isRequired,

  imgWidth: PropTypes.number,
  imgHeight: PropTypes.number,
  cropVariants: PropTypes.arrayOf(cropVariantShape),
  defaultCrop: PropTypes.shape({
    width: PropTypes.number,
    height: PropTypes.number,
    x: PropTypes.number,
    y: PropTypes.number,
  }),
};

const defaultProps = {
  imgWidth: null,
  imgHeight: null,
  cropVariants: [],
  defaultCrop: {
    card: {
      x: 0,
      y: 0,
      width: 100,
      alignVertical: true,
    },
    details: {
      x: 0,
      y: 0,
      width: 100,
      alignVertical: true,
    },
  },
};

const isCropDataComplete = crop =>
  _.every([
    _.isObject(crop),
    _.has(crop, 'width'),
    _.has(crop, 'height'),
    _.has(crop, 'x'),
    _.has(crop, 'y'),
  ]);

function makeAspectCrop(crop, imageAspect) {
  const completeCrop = { ...crop };

  if (crop.width) {
    completeCrop.height = crop.width / crop.aspect * imageAspect;
  } else if (crop.height) {
    completeCrop.width = crop.height * crop.aspect / imageAspect;
  }

  if (crop.y + crop.height > 100) {
    completeCrop.height = 100 - crop.y;
    completeCrop.width = crop.height * crop.aspect / imageAspect;
  }

  if (crop.x + crop.width > 100) {
    completeCrop.width = 100 - crop.x;
    completeCrop.height = crop.width / crop.aspect * imageAspect;
  }

  return completeCrop;
}

class ImagesCrop extends React.PureComponent {
  constructor(props) {
    super(props);

    const {
      initialValue,
      defaultCrop,
      cropVariants,
      imgWidth,
      imgHeight,
    } = this.props;

    const cropsArr = cropVariants.map(({ name, aspectX, aspectY }) => {
      const defaultCropParams = _.get(defaultCrop, name, {
        width: 100,
        x: 0,
        y: 0,
      });
      let finalDefaultValue;

      if (imgWidth && imgHeight) {
        const alignVerticalDefaultCrop = _.get(
          defaultCropParams,
          'alignVertical',
          false,
        );
        finalDefaultValue = makeAspectCrop(
          {
            ...defaultCropParams,
            aspect: aspectX / aspectY,
          },
          imgWidth / imgHeight,
        );

        if (alignVerticalDefaultCrop) {
          finalDefaultValue.y = (100 - finalDefaultValue.height) / 2;
        }
      } else {
        finalDefaultValue = defaultCropParams;
      }

      return {
        ..._.get(initialValue, name, finalDefaultValue),
        name,
        aspect: aspectX / aspectY,
      };
    });

    this.state = {
      active: _.first(cropVariants).name,
      crops: _.keyBy(cropsArr, 'name'),
    };
  }

  handleChangeCrop = crop => {
    const { active, crops } = this.state;
    const newCrops = {
      ...crops,
      [active]: {
        ...crops[active],
        ...crop,
      },
    };

    this.setState({
      crops: newCrops,
    });

    this.props.onChange(newCrops);
  };

  handlePreviewClick = name => {
    this.setState({
      active: name,
    });
  };

  refContainer = container => {
    this.containerElement = container;
  };

  render() {
    const { src, cropVariants } = this.props;
    const { active, crops } = this.state;
    const activeCropData = crops[active];

    return (
      <div styleName="container" ref={this.refContainer}>
        <div styleName="cropper">
          <ReactCrop
            src={src}
            crop={activeCropData}
            onChange={this.handleChangeCrop}
            onImageLoaded={this.handleChangeCrop}
            onAspectRatioChange={this.handleChangeCrop}
          />
        </div>
        <div styleName="previews-wrap">
          {cropVariants.map(variant => {
            const {
              name,
              tooltipSrc,
              tooltipWidth,
              tooltipHeight,
              captionIntl,
              aspectX,
              aspectY,
              previewStyle,
            } = variant;
            const cropData = crops[name];
            const isActive = name === active;
            const showImg = isActive || isCropDataComplete(cropData);

            return (
              <Preview
                key={name}
                name={name}
                src={src}
                showImg={showImg}
                aspectX={aspectX}
                aspectY={aspectY}
                cropData={cropData}
                active={isActive}
                style={previewStyle}
                tooltipSrc={tooltipSrc}
                tooltipWidth={tooltipWidth}
                tooltipHeight={tooltipHeight}
                captionIntl={captionIntl}
                onClick={this.handlePreviewClick}
              />
            );
          })}
        </div>
      </div>
    );
  }
}

ImagesCrop.propTypes = propTypes;
ImagesCrop.defaultProps = defaultProps;

export default ImagesCrop;
