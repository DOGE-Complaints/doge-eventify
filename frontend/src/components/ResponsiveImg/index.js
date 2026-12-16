/**
 * ResponsiveImg
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

const breakpoints = {
  xlg: '(min-width: 1200px)',
  lg: '(min-width: 1080px)',
  md: '(min-width: 992px)',
  sm: '(min-width: 480px)',
  xs: '(min-width: 100px)',
};

const orderedSizesArr = ['xs', 'sm', 'md', 'lg', 'xlg'].reverse();

const propTypes = {
  images: PropTypes.arrayOf(
    PropTypes.shape({
      src: PropTypes.string.isRequired,
      media: PropTypes.string,
      size: PropTypes.oneOf(orderedSizesArr),
    }),
  ).isRequired,

  defaultSrc: PropTypes.string,
  alt: PropTypes.string,
  style: PropTypes.object,
  className: PropTypes.string,
};

const defaultProps = {
  defaultSrc: null,
  alt: '',
  style: null,
  className: '',
};

const baseImgStyle = {
  maxWidth: '100%',
};

const sortSrcSet = (srcset = []) =>
  srcset.sort(
    (a, b) =>
      _.indexOf(orderedSizesArr, _.get(a, 'size')) -
      _.indexOf(orderedSizesArr, _.get(b, 'size')),
  );

function ResponsiveImg(props) {
  const { defaultSrc, images, alt, className, style } = props;
  const finalDefaultSrc = defaultSrc || _.get(_.last(images), 'src');
  const finalStyle = _.merge({}, baseImgStyle, style);

  return (
    <picture>
      {sortSrcSet(images).map(({ src, media, size }) => {
        const mediaProp = size ? breakpoints[size] : media;
        return (
          <source
            key={`${src}-${size}-${media}`}
            srcSet={src}
            media={mediaProp}
          />
        );
      })}
      <source srcSet={finalDefaultSrc} />
      <img
        srcSet={finalDefaultSrc}
        className={className}
        style={finalStyle}
        alt={alt}
      />
    </picture>
  );
}

ResponsiveImg.propTypes = propTypes;
ResponsiveImg.defaultProps = defaultProps;

export default ResponsiveImg;
