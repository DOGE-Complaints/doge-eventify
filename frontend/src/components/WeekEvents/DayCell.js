/**
 * WeekEventsDayCell
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import { Overlay } from 'react-overlays';
import _ from 'lodash';
import moment from 'moment';
import cx from 'classnames';

import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';
import { EventInstanceSimpleCard } from 'components/EventInstanceCard';
import Balloon from './Balloon';
import './styles.scss';

const propTypes = {
  weekDay: momentPropTypes.momentObj,
  event: PropTypes.array.isRequired,

  isHoliday: PropTypes.bool,
};

const defaultProps = {
  isHoliday: false,
};

class WeekEventsDayCell extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showBalloon: false,
      placement: 'top',
    };
  }

  refContainer = container => {
    this.containerElement = container;
  };

  refBalloon = balloon => {
    this.balloonElement = balloon;
  };

  getContainerElement = () => this.containerElement;

  handleClick = () => {
    let newState = { showBalloon: true };
    if (this.balloonElement) {
      const rect = this.balloonElement.getBoundingClientRect();
      if (rect.top < 0) {
        newState = { showBalloon: true, placement: 'bottom' };
      }
    }
    this.setState({ ...newState });
  };

  handleClose = () => {
    this.setState({
      showBalloon: false,
    });
  };

  renderDates = instances => {
    const sortedInstances = _.sortBy(instances, 'startsAt');

    return (
      <div>
        {sortedInstances.map(instance => {
          const eventTime = timeRangeByStartAndDuration(
            instance.startsAt,
            instance.duration,
          );

          return <div key={`${instance.eventInstanceId}`}>{eventTime}</div>;
        })}
      </div>
    );
  };

  checkInstancesLocations = instances => {
    if (_.isEmpty(instances)) return true;

    const firstLocation = instances[0].locationId;
    const isSameLocation = _.every(instances, ['locationId', firstLocation]);

    return isSameLocation;
  };

  render() {
    const { weekDay, event, isHoliday } = this.props;
    const { showBalloon, placement } = this.state;
    const todayInstances = event.reduce(
      (acc, instance) =>
        moment(instance.date).isSame(weekDay, 'day') ? [...acc, instance] : acc,
      [],
    );
    const dayIsEmpty = _.isEmpty(todayInstances);
    const isSameLocations = this.checkInstancesLocations(todayInstances);
    const showPopup = showBalloon && !isSameLocations;
    const dayStyleName = cx('column-day', {
      'column-day--active': !dayIsEmpty && !isSameLocations,
      'column-day--holiday': isHoliday,
    });

    return (
      <div
        styleName={dayStyleName}
        ref={this.refContainer}
        onClick={this.handleClick}
      >
        {dayIsEmpty || this.renderDates(todayInstances)}

        <Overlay
          show={showPopup}
          placement={placement}
          target={this.getContainerElement}
        >
          {showPopup && (
            <Balloon
              refElement={this.refBalloon}
              placement={placement}
              onClose={this.handleClose}
            >
              <EventInstanceSimpleCard
                instances={todayInstances}
                onClose={this.handleClose}
              />
            </Balloon>
          )}
        </Overlay>
      </div>
    );
  }
}

WeekEventsDayCell.propTypes = propTypes;
WeekEventsDayCell.defaultProps = defaultProps;

export default WeekEventsDayCell;
