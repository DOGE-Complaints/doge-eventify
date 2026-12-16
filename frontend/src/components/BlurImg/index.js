/**
 * BlurImg
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

const propTypes = {
  src: PropTypes.string.isRequired,

  blurRadius: PropTypes.number,
  style: PropTypes.object,
  className: PropTypes.string,
};

const defaultProps = {
  blurRadius: 16,
  style: null,
  className: '',
};

const baseContainerStyle = {
  backgroundSize: 'cover',
  backgroundRepeat: 'no-repeat',
  width: '100%',
  height: '100%',
};

function BlurImg(props) {
  const { src, blurRadius, style, className } = props;
  const finalStyle = _.merge({}, baseContainerStyle, style, {
    filter: `blur(${blurRadius}px)`,
    backgroundImage: `url(${src})`,
  });

  return <div style={finalStyle} className={className} />;
}

BlurImg.propTypes = propTypes;
BlurImg.defaultProps = defaultProps;

export default BlurImg;
