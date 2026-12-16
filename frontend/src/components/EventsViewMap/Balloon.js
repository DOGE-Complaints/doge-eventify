import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import Slider from 'react-slick';
import _ from 'lodash';
import cx from 'classnames';
import moment from 'moment';

import ComponentLoading from 'core/components/ComponentLoading';
import withFormats from 'containers/Formats';
import Icon from 'components/Icon';
import FormattedPrice from 'components/FormattedPrice';
import Link from 'containers/Link';
import Translate from 'containers/Translate';
import { PricePerEnum } from 'core/evt-enums';
import { withViewport } from 'core/responsive';
import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';
import getEventUrl from 'shared/getEventUrl';

import styles from './styles.scss';

const propTypes = {
  instances: PropTypes.arrayOf(PropTypes.object).isRequired,

  formats: PropTypes.arrayOf(PropTypes.object),
  positionTop: PropTypes.number,
  positionLeft: PropTypes.number,
  arrowOffsetLeft: PropTypes.string,
  viewport: PropTypes.object,
  openInNewTab: PropTypes.bool,
  showLoader: PropTypes.bool,
};

const defaultProps = {
  formats: [],
  positionTop: 0,
  positionLeft: 0,
  arrowOffsetLeft: null,
  viewport: null,
  openInNewTab: false,
  showLoader: false,
};

const nextArrow = (
  <Icon
    name="arrow-right"
    fontSize="33px"
    containerClassName={styles['slider-arrow-next']}
    button
  />
);
const prevArrow = (
  <Icon
    name="arrow-left"
    fontSize="33px"
    containerClassName={styles['slider-arrow-prev']}
    button
  />
);

class Balloon extends React.PureComponent {
  renderSlide = (instance, index) => {
    const {
      cover,
      title,
      formatId,
      date,
      prices,
      eventId,
      startsAt,
      duration,
    } = instance;
    const { openInNewTab, formats } = this.props;
    const formatObj = _.find(formats, ['id', formatId]);
    const price =
      prices && Object.keys(prices).length
        ? prices[Object.keys(prices)[0]]
        : null;
    const url = getEventUrl(instance);
    const timeRange = timeRangeByStartAndDuration(startsAt, duration);
    const formattedDate = `${moment(date, 'YYYY-MM-DD').format(
      'dddd D MMMM YYYY',
    )} ${timeRange}`;
    const imgStyle = {
      backgroundImage: `url("${cover.replace('{{size}}', '/sm')}")`,
    };
    const Element = openInNewTab ? 'a' : Link;
    const target = openInNewTab ? '_blank' : null;
    const to = openInNewTab ? null : url;
    const href = openInNewTab ? url : null;
    return (
      <div key={`${eventId}_${index}`}>
        <Element
          to={to}
          href={href}
          target={target}
          styleName="slide"
          data-index={index}
        >
          <div styleName="slide_img" style={imgStyle} />
          <div styleName="slide_desc">
            <div styleName="slide_title">
              <Translate value={title} />
            </div>
            <div styleName="slide_short_info">
              <Translate value={formatObj.title} />
              {date && <span> · {formattedDate}</span>}
            </div>
            {price && (
              <div styleName="slide_price">
                <Icon
                  name="ticket"
                  color="purple"
                  fontSize="16px"
                  containerClassName={styles.slide_price_icon}
                />
                <FormattedMessage {...PricePerEnum.of(price.per).translate} />
                <span>: </span>
                <FormattedPrice
                  currencyCode={price.currency.iso}
                  value={price.amount}
                />
              </div>
            )}
          </div>
        </Element>
      </div>
    );
  };

  renderContent() {
    const {
      instances,
      positionTop,
      positionLeft,
      arrowOffsetLeft,
      viewport,
      showLoader,
    } = this.props;
    let style = {};
    let arrowStyle = null;
    if (viewport.isMobile) {
      style = {
        top: positionTop < 56 ? 56 : positionTop,
        left: 0,
        right: 0,
      };
      arrowStyle = {
        left: arrowOffsetLeft,
        transform: 'translate(-50%, 0)',
      };
    } else {
      style = {
        top: positionTop,
        left: positionLeft,
        transform: arrowOffsetLeft ? `translateX(${arrowOffsetLeft})` : null,
      };
    }
    const sliderSettings = {
      dots: false,
      speed: 500,
      slidesToShow: 1,
      slidesToScroll: 1,
      adaptiveHeight: true,
      draggable: false,
      useCSS: true,
      nextArrow,
      prevArrow,
    };
    const contentStyleName = cx('balloon_content', {
      'balloon_content--with-slider': instances.length > 1,
    });

    let content = null;

    if (showLoader) {
      content = <ComponentLoading minHeight={90} />;
    } else if (instances.length > 1) {
      content = (
        <Slider {...sliderSettings}>{instances.map(this.renderSlide)}</Slider>
      );
    } else {
      content = this.renderSlide(instances[0]);
    }
    return (
      <div styleName="balloon" style={style}>
        <div styleName="balloon_inner">
          <div styleName={contentStyleName}>{content}</div>
        </div>
        <span styleName="balloon_arrow" style={arrowStyle} />
      </div>
    );
  }

  render() {
    const { instances, showLoader } = this.props;
    return _.isEmpty(instances) && !showLoader ? null : this.renderContent();
  }
}

Balloon.propTypes = propTypes;
Balloon.defaultProps = defaultProps;

export default withViewport()(withFormats(Balloon));
