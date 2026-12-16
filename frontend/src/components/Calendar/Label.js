/**
 * CalendarDayLabel
 */

import PropTypes from 'prop-types';

import React from 'react';
import ReactSlider from 'react-slick';
import _ from 'lodash';
import shortId from 'shortid';
import { FormattedMessage } from 'react-intl';
import { Overlay } from 'react-overlays';

import Icon from 'components/Icon';
import Card from 'components/EventCard/PlainCard';
import EventDateTimeLocationCard from 'components/EventDateTimeLocationCard';
import Translate from 'containers/Translate';
import withFormats from 'containers/Formats';
import Balloon from './Balloon';
import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  format: PropTypes.number.isRequired,

  events: PropTypes.arrayOf(PropTypes.object),
  formats: PropTypes.arrayOf(PropTypes.object),
  color: PropTypes.string,
  event: PropTypes.object,
  isEmbedded: PropTypes.bool,
  containerElement: PropTypes.func,
};

const defaultProps = {
  events: [],
  color: 'green',
  event: null,
  isEmbedded: false,
  containerElement: null,
};

const sliderPrevArrow = (
  <Icon
    name="arrow-left"
    fontSize="32px"
    containerClassName={styles['balloon-slider__prev']}
    button
  />
);
const sliderNextArrow = (
  <Icon
    name="arrow-right"
    fontSize="32px"
    containerClassName={styles['balloon-slider__next']}
    button
  />
);
const sliderProps = {
  slidesToShow: 1,
  slidesToScroll: 1,
  dots: false,
  infinite: true,
  speed: 500,
  adaptiveHeight: true,
  prevArrow: sliderPrevArrow,
  nextArrow: sliderNextArrow,
};

class CalendarDayLabel extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showBallon: false,
      placement: 'top',
    };
  }

  getContainerElement = () => this.containerElement;

  refContainer = container => {
    this.containerElement = container;
  };

  refBalloon = balloon => {
    this.balloonElement = balloon;
  };

  handleClick = () => {
    this.setState({ showBalloon: true });
  };

  handleClose = () => {
    this.setState({
      showBalloon: false,
    });
  };

  renderLabel() {
    const { format, formats, events, color } = this.props;

    if (_.isArray(format)) {
      return (
        <div key={shortId.generate()} styleName={`label label--${color}`}>
          <span styleName="label__format">
            <FormattedMessage
              {...messages.formatsAndMore}
              values={{ count: format.length }}
            />
          </span>
        </div>
      );
    } else {
      const formatObj = _.find(formats, ['id', format]);
      const count = _.size(events);

      return (
        <div key={shortId.generate()} styleName={`label label--${color}`}>
          <span styleName="label__format">
            <Translate value={formatObj.title} />
          </span>
          {count > 1 && <span styleName="label__count">&nbsp;{count}</span>}
        </div>
      );
    }
  }

  renderBalloonContent = () => {
    const { events, event, isEmbedded } = this.props;
    const count = _.size(events);
    const showSlider = !event && count > 1;
    const onSaveEvent = () => {};
    const showDateTimeAndLocationsOnly = !!event;
    let result;
    if (showSlider) {
      result = (
        <ReactSlider {...sliderProps}>
          {events.map(inst => (
            <div key={inst.eventInstanceId}>
              <Card
                {...inst}
                prices={_.map(_.get(inst, 'prices'))}
                onSaveEvent={onSaveEvent}
                extended
                withoutBounds
                openInNewTab={!isEmbedded}
                isEmbedded={isEmbedded}
              />
            </div>
          ))}
        </ReactSlider>
      );
    } else if (showDateTimeAndLocationsOnly) {
      result = (
        <EventDateTimeLocationCard
          {...events[0]}
          events={events}
          eventDetails={event}
          onSaveEvent={onSaveEvent}
          openInNewTab={!isEmbedded}
          isEmbedded={isEmbedded}
        />
      );
    } else {
      result = (
        <Card
          {...events[0]}
          prices={_.map(_.get(events, '0.prices'))}
          onSaveEvent={onSaveEvent}
          extended
          withoutBounds
          openInNewTab={!isEmbedded}
          isEmbedded={isEmbedded}
        />
      );
    }

    return result;
  };

  render() {
    const { isEmbedded, containerElement } = this.props;
    const { showBalloon, placement } = this.state;
    const withSlider = _.size(this.props.events) > 1;
    const target = isEmbedded ? containerElement : this.getContainerElement;

    return (
      <div
        styleName="label-container"
        ref={this.refContainer}
        onClick={this.handleClick}
      >
        {this.renderLabel()}

        <Overlay show={showBalloon} placement={placement} target={target}>
          {showBalloon && (
            <Balloon
              refElement={this.refBalloon}
              withSlider={withSlider}
              placement={placement}
              fixedWidth
              onClose={this.handleClose}
              centered={isEmbedded}
              withCross={isEmbedded}
            >
              {this.renderBalloonContent()}
            </Balloon>
          )}
        </Overlay>
      </div>
    );
  }
}

CalendarDayLabel.propTypes = propTypes;
CalendarDayLabel.defaultProps = defaultProps;

export default withFormats(CalendarDayLabel);
