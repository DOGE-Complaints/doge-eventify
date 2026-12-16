/**
 * ImagesCropPreview
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';
import Measure from 'react-measure';

import LightTooltip from 'components/LightTooltip';
import { messageShape } from 'core/evt-prop-types';
import messages from './messages';
import './styles.scss';

const propTypes = {
  name: PropTypes.string.isRequired,
  aspectX: PropTypes.number.isRequired,
  aspectY: PropTypes.number.isRequired,
  onClick: PropTypes.func.isRequired,

  src: PropTypes.string,
  active: PropTypes.bool,
  showImg: PropTypes.bool,
  cropData: PropTypes.object,
  tooltipSrc: PropTypes.string,
  tooltipWidth: PropTypes.number,
  tooltipHeight: PropTypes.number,
  style: PropTypes.object,
  captionIntl: messageShape,
};

const defaultProps = {
  src: null,
  active: false,
  showImg: false,
  cropData: null,
  tooltipSrc: '',
  tooltipWidth: null,
  tooltipHeight: null,
  style: null,
  captionIntl: null,
};

class ImagesCropPreview extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      imgWidth: null,
      imgHeight: null,
      showTooltip: false,
    };
  }

  handleMeasureImg = ({ width, height }) => {
    this.setState({
      imgWidth: width,
      imgHeight: height,
    });
  };

  handleClick = () => {
    this.props.onClick(this.props.name);
  };

  handleTooltipHandlerMouseMove = () => {
    if (!this.state.showTooltip) {
      this.setState({
        showTooltip: true,
      });
    }
  };

  handleTooltipHandlerMouseLeave = () => {
    this.setState({
      showTooltip: false,
    });
  };

  storeRefTooltipHandler = tooltipHandler => {
    this.tooltipHandler = tooltipHandler;
  };

  storeRefImg = img => {
    this.imgElement = img;
  };

  renderImage() {
    const { src, cropData, aspectX, aspectY, showImg, active } = this.props;
    const { imgWidth, imgHeight } = this.state;
    const imgWrapperStyle = {
      paddingTop: `${aspectY / aspectX * 100}%`,
    };
    const imgWrapperStyleName = cx('preview__img', {
      'preview__img--active': active,
      'preview__img--show-img': showImg,
    });
    const imgStyle = {};

    if (this.imgElement && _.isObject(cropData) && imgWidth && imgHeight) {
      const cropX = _.get(cropData, 'x', 0);
      const cropY = _.get(cropData, 'y', 0);
      const cropWidth = _.get(cropData, 'width', 0);
      const cropHeight = _.get(cropData, 'height', 0);
      const imgNaturalWidth = this.imgElement.naturalWidth;
      const imgNaturalHeight = this.imgElement.naturalHeight;
      const cropPixelWidth = imgNaturalWidth / 100 * cropWidth;
      const cropPixelHeight = imgNaturalHeight / 100 * cropHeight;
      const scale = Math.min(
        imgWidth / cropPixelWidth,
        imgHeight / cropPixelHeight,
      );

      const translateX = `${-cropX}%`;
      const translateY = `${-cropY}%`;
      const translate = `translate(${translateX}, ${translateY})`;

      imgStyle.width = imgNaturalWidth * scale;
      imgStyle.height = imgNaturalHeight * scale;
      imgStyle.transform = translate;
      imgStyle.WebkitTransform = translate;
      imgStyle.MozTransform = translate;
      imgStyle.OTransform = translate;
    }
    return (
      <Measure
        onMeasure={this.handleMeasureImg}
        whitelist={['width', 'height']}
        useClone
      >
        <div
          styleName={imgWrapperStyleName}
          style={imgWrapperStyle}
          onClick={this.handleClick}
          role="button"
          tabIndex={0}
        >
          {src && (
            <img ref={this.storeRefImg} src={src} style={imgStyle} alt="" />
          )}
          <span styleName="preview__img__placeholder">
            <FormattedMessage {...messages.imagePlaceholder} />
          </span>
        </div>
      </Measure>
    );
  }

  renderCaption() {
    const { captionIntl, tooltipSrc, tooltipWidth, tooltipHeight } = this.props;
    const showTooltip = !_.isEmpty(tooltipSrc);
    return (
      <div styleName="preview__caption">
        <FormattedMessage {...captionIntl} />

        {showTooltip && (
          <span
            styleName="preview__caption__tooltip-handler"
            onMouseMove={this.handleTooltipHandlerMouseMove}
            onMouseLeave={this.handleTooltipHandlerMouseLeave}
            ref={this.storeRefTooltipHandler}
          >
            ?
          </span>
        )}

        {showTooltip && (
          <LightTooltip
            target={this.tooltipHandler}
            placement="right"
            show={this.state.showTooltip}
            styleName="tooltip"
            smallPaddings
          >
            <img
              src={tooltipSrc}
              width={tooltipWidth}
              height={tooltipHeight}
              alt=""
            />
          </LightTooltip>
        )}
      </div>
    );
  }

  render() {
    const { captionIntl, style } = this.props;
    return (
      <div styleName="preview" style={style}>
        {_.isObject(captionIntl) && this.renderCaption()}

        {this.renderImage()}
      </div>
    );
  }
}

ImagesCropPreview.propTypes = propTypes;
ImagesCropPreview.defaultProps = defaultProps;

export default ImagesCropPreview;
