/**
 * PhotosOverlay
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Modal } from 'react-overlays';
import SwipeableViews from 'react-swipeable-views';
import { bindKeyboard } from 'react-swipeable-views-utils';
import cx from 'classnames';

import { MediaQuery } from 'core/responsive';
import Icon from 'components/Icon';
import isTouchDevice from 'utils/isTouchDevice';
import styles from './photos-overlay.scss';

const BindKeyboardSwipeableViews = bindKeyboard(SwipeableViews);

const propTypes = {
  images: PropTypes.arrayOf(PropTypes.object).isRequired,
  onHide: PropTypes.func.isRequired,

  show: PropTypes.bool,
  initialIndex: PropTypes.number,
  springConfig: PropTypes.shape({
    duration: PropTypes.string,
    easeFunction: PropTypes.string,
    delay: PropTypes.string,
  }),
  prevArrowIcon: PropTypes.element,
  nextArrowIcon: PropTypes.element,
  closeIcon: PropTypes.element,
};

const defaultProps = {
  show: false,
  initialIndex: 0,
  springConfig: {
    duration: '0.35s',
    easeFunction: 'cubic-bezier(0.15, 0.3, 0.25, 1)',
    delay: '0s',
  },
  prevArrowIcon: <Icon name="arrow-left" color="inherit" fontSize="inherit" />,
  nextArrowIcon: <Icon name="arrow-right" color="inherit" fontSize="inherit" />,
  closeIcon: <Icon name="cross" color="inherit" fontSize="inherit" />,
};

const modalAndSwipeStyles = {
  modalStyle: {
    display: 'block',
    position: 'fixed',
    overflow: 'hidden',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9000,
  },
  backdropStyle: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 10,
    background: '#000',
  },
  swipeViewStyle: {
    zIndex: '20',
    color: '#fff',
    position: 'absolute',
    left: '0',
    right: '0',
    top: '0',
    bottom: '0',
  },
  swipeContainerStyle: {
    height: '100%',
    willChange: 'transform',
  },
  swipeSlideStyle: {
    height: '100%',
  },
};

class PhotosOverlay extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      currentIndex: this.props.initialIndex,
      isDragging: false,
      isPresentationMode: false,
    };

    this.isTouchDevice = isTouchDevice();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { currentIndex } = this.state;
    const { show } = this.props;

    if (!show && nextProps.show && currentIndex !== nextProps.initialIndex) {
      this.gotoIndex(nextProps.initialIndex);
    }
  }

  checkIndexInBounds = index => {
    const lastIndex = this.props.images.length;

    return index >= 0 && index < lastIndex;
  };

  gotoPrevious = () => {
    this.gotoIndex(this.state.currentIndex - 1);
  };

  gotoNext = () => {
    this.gotoIndex(this.state.currentIndex + 1);
  };

  gotoIndex = index => {
    if (this.checkIndexInBounds(index)) {
      this.setState({
        currentIndex: index,
      });
    }
  };

  handleChangeIndex = index => {
    this.gotoIndex(index);
  };

  handleSwitching = (index, type) => {
    if (this.state.isDragging && type === 'end') {
      this.setState({
        isDragging: false,
      });
    }
  };

  handleMouseUp = () => {
    this.setState({
      isDragging: false,
    });
  };

  handleMouseDown = () => {
    this.setState({
      isDragging: true,
    });
  };

  handleClickThumb = e => {
    const index = e.target.getAttribute('data-img-index');
    this.gotoIndex(parseInt(index, 10));
  };

  handleDragImg = e => {
    e.preventDefault();
    return false;
  };

  handleClick = () => {
    if (!this.isTouchDevice) return;

    this.setState({
      isPresentationMode: !this.state.isPresentationMode,
    });
  };

  renderCounter(index, fixed = false) {
    const { images } = this.props;
    const totalImages = images.length;
    const styleName = cx('counter', {
      'counter--fixed': fixed,
    });

    return (
      <div styleName={styleName}>
        {index + 1}/{totalImages}
      </div>
    );
  }

  renderImage = (img, index) => (
    <div key={img.src} styleName="img-container">
      <img src={img.src} alt="" onDragStart={this.handleDragImg} />

      {this.renderCounter(index)}
    </div>
  );

  renderThumbs = () => {
    const { images } = this.props;
    const { currentIndex } = this.state;

    return (
      <div styleName="thumbs-container">
        <div styleName="thumbs-container__scroller">
          {images.map((img, index) => {
            const isActive = index === currentIndex;
            return this.renderThumbImage(img, index, isActive);
          })}
        </div>
      </div>
    );
  };

  renderThumbImage = (img, index, isActive = false) => {
    const src = img.thumbnail || img.src;
    const styleName = cx('thumb', {
      'thumb--active': isActive,
    });
    const style = {
      backgroundImage: `url("${src}")`,
    };
    return (
      <div
        key={img.src}
        styleName={styleName}
        style={style}
        onClick={this.handleClickThumb}
        data-img-index={index}
        role="button"
        tabIndex={0}
      />
    );
  };

  renderControls = () => {
    const { onHide, prevArrowIcon, nextArrowIcon, closeIcon } = this.props;
    const { currentIndex } = this.state;
    const nextIndexInBounds = this.checkIndexInBounds(currentIndex + 1);
    const prevIndexInBounds = this.checkIndexInBounds(currentIndex - 1);

    return (
      <div>
        <button
          type="button"
          styleName="arrow-button arrow-prev-button"
          onClick={this.gotoPrevious}
          disabled={!prevIndexInBounds}
        >
          {prevArrowIcon}
        </button>

        <button
          type="button"
          styleName="arrow-button arrow-next-button"
          onClick={this.gotoNext}
          disabled={!nextIndexInBounds}
        >
          {nextArrowIcon}
        </button>

        <button type="button" styleName="close-button" onClick={onHide}>
          {closeIcon}
        </button>

        {this.renderCounter(currentIndex, true)}
      </div>
    );
  };

  render() {
    const { show, images, springConfig, onHide } = this.props;
    const { currentIndex, isDragging, isPresentationMode } = this.state;
    const containerStyleName = cx('container', {
      'is-dragging': isDragging,
      'is-presentation-mode': isPresentationMode,
    });

    return (
      <Modal
        show={show}
        onHide={onHide}
        style={modalAndSwipeStyles.modalStyle}
        backdropStyle={modalAndSwipeStyles.backdropStyle}
        backdropClassName={styles.backdrop}
      >
        <div styleName={containerStyleName}>
          <div styleName="swipe-view-wrapper">
            <BindKeyboardSwipeableViews
              index={currentIndex}
              onChangeIndex={this.handleChangeIndex}
              onSwitching={this.handleSwitching}
              style={modalAndSwipeStyles.swipeViewStyle}
              containerStyle={modalAndSwipeStyles.swipeContainerStyle}
              slideStyle={modalAndSwipeStyles.swipeSlideStyle}
              hysteresis={0.4}
              springConfig={springConfig}
              onMouseDown={this.handleMouseDown}
              onMouseUp={this.handleMouseUp}
              onClick={this.handleClick}
              enableMouseEvents
              resistance
            >
              {images.map(this.renderImage)}
            </BindKeyboardSwipeableViews>
          </div>

          {this.renderControls()}

          <MediaQuery minWidth={992}>{this.renderThumbs()}</MediaQuery>
        </div>
      </Modal>
    );
  }
}

PhotosOverlay.propTypes = propTypes;
PhotosOverlay.defaultProps = defaultProps;

export default PhotosOverlay;
