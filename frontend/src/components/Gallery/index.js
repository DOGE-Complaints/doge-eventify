/**
 * Gallery
 */

import PropTypes from 'prop-types';

import React from 'react';
import ReactSlider from 'react-slick';
import cx from 'classnames';
import _ from 'lodash';

import { MediaQuery } from 'core/responsive';
import Icon from 'components/Icon';
import PhotosOverlay from './PhotosOverlay';
import styles from './styles.scss';

const propTypes = {
  images: PropTypes.arrayOf(PropTypes.object).isRequired,
  numberThumbnailsShow: PropTypes.number,
};
const defaultProps = {
  numberThumbnailsShow: -1,
};

const sliderPrevArrow = (
  <Icon
    name="arrow-left"
    fontSize="32px"
    containerClassName={styles['gallery-slider__prev']}
    button
  />
);
const sliderNextArrow = (
  <Icon
    name="arrow-right"
    fontSize="32px"
    containerClassName={styles['gallery-slider__next']}
    button
  />
);
const sliderProps = {
  slidesToShow: 1,
  slidesToScroll: 1,
  dots: false,
  infinite: true,
  speed: 500,
  prevArrow: sliderPrevArrow,
  nextArrow: sliderNextArrow,
};

class Gallery extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showOverlay: false,
      currentImageIndex: 0,
    };
  }

  showOverlay = index => {
    this.setState({
      currentImageIndex: index,
      showOverlay: true,
    });
  };

  hideOverlay = () => {
    this.setState({
      showOverlay: false,
    });
  };

  handleClickThumb = e => {
    e.preventDefault();

    const index = e.currentTarget.getAttribute('data-index');
    this.showOverlay(parseInt(index, 10));
  };

  renderGallery = isMobile => {
    const { numberThumbnailsShow } = this.props;
    const images =
      numberThumbnailsShow > 0 && !isMobile
        ? this.props.images.slice(0, numberThumbnailsShow)
        : this.props.images;
    const countHiddenImages = this.props.images.length - images.length;
    const gallery = images.map((obj, i) => {
      const thumbnail = obj.thumbnail || obj.src;
      const showCountHiddenImages = _.every([
        !isMobile,
        countHiddenImages > 0,
        numberThumbnailsShow > 0,
        i === numberThumbnailsShow - 1,
      ]);
      return (
        <div
          styleName="thumbnail_wrap"
          key={i} // eslint-disable-line react/no-array-index-key
        >
          <a
            href={obj.src}
            styleName="thumbnail"
            onClick={this.handleClickThumb}
            data-index={i}
          >
            <img src={thumbnail} alt="" styleName="thumbnail_img" />
            {showCountHiddenImages && (
              <div styleName="thumbnail_count_hidden">+{countHiddenImages}</div>
            )}
          </a>
        </div>
      );
    });
    const galleryStyleName = cx('gallery', {
      'gallery-slider': isMobile,
    });
    return (
      <div styleName={galleryStyleName}>
        {isMobile ? (
          <ReactSlider {...sliderProps}>{gallery}</ReactSlider>
        ) : (
          gallery
        )}
      </div>
    );
  };

  render() {
    return (
      <div styleName="container">
        <MediaQuery maxWidth={767}>{this.renderGallery}</MediaQuery>

        <PhotosOverlay
          show={this.state.showOverlay}
          images={this.props.images}
          onHide={this.hideOverlay}
          initialIndex={this.state.currentImageIndex}
        />
      </div>
    );
  }
}

Gallery.propTypes = propTypes;
Gallery.defaultProps = defaultProps;

export default Gallery;
