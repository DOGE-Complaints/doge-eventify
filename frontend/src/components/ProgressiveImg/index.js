/**
 * ProgressiveImg
 */

import React from 'react';
import PropTypes from 'prop-types';

import BlurImg from 'components/BlurImg';
import ResponsiveImg from 'components/ResponsiveImg';
import './styles.scss';

const propTypes = {
  images: PropTypes.arrayOf(PropTypes.object).isRequired,

  tinySrc: PropTypes.string,
  blurRadius: PropTypes.number,
  style: PropTypes.object,
  className: PropTypes.string,
  imgStyle: PropTypes.object,
  imgClassName: PropTypes.string,
};

const defaultProps = {
  tinySrc: null,
  blurRadius: undefined,
  style: null,
  className: '',
  imgStyle: null,
  imgClassName: '',
};

function ProgressiveImg(props) {
  const {
    images,
    tinySrc,
    blurRadius,
    style,
    className,
    imgStyle,
    imgClassName,
  } = props;

  return (
    <div styleName="container" className={className} style={style}>
      {tinySrc && (
        <BlurImg styleName="blur-img" src={tinySrc} blurRadius={blurRadius} />
      )}

      <ResponsiveImg
        styleName="img"
        images={images}
        className={imgClassName}
        style={imgStyle}
      />
    </div>
  );
}

ProgressiveImg.propTypes = propTypes;
ProgressiveImg.defaultProps = defaultProps;

export default ProgressiveImg;
