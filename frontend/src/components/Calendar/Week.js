/**
 * CalendarWeek
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import _ from 'lodash';

import Day from './Day';
import './styles.scss';

const propTypes = {
  week: momentPropTypes.momentObj.isRequired,
  formatColorMap: PropTypes.object.isRequired,
  isDayDisabled: PropTypes.func.isRequired,

  events: PropTypes.object,
  event: PropTypes.object,
  isEmbedded: PropTypes.bool,
  containerElement: PropTypes.func,
};

const defaultProps = {
  events: null,
  event: null,
  isEmbedded: false,
  containerElement: null,
};

const getWeekDays = week => {
  const firstWeekDay = week.startOf('isoWeek').clone();
  return _.range(7).map(index => firstWeekDay.clone().add(index, 'day'));
};

class CalendarWeek extends React.PureComponent {
  render() {
    const {
      week,
      events,
      formatColorMap,
      isDayDisabled,
      event,
      isEmbedded,
      containerElement,
    } = this.props;
    const weekDays = getWeekDays(week);
    const now = new Date();

    return (
      <div styleName="week">
        {weekDays.map(day => (
          <Day
            key={day.toString()}
            day={day}
            selected={day.isSame(now, 'day')}
            disabled={isDayDisabled(day)}
            events={events}
            formatColorMap={formatColorMap}
            event={event}
            isEmbedded={isEmbedded}
            containerElement={containerElement}
          />
        ))}
      </div>
    );
  }
}

CalendarWeek.propTypes = propTypes;
CalendarWeek.defaultProps = defaultProps;

export default CalendarWeek;
