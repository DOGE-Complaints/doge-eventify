/**
 * WeekEventsRow
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import _ from 'lodash';
import moment from 'moment';

import EventTitleCell from './EventTitleCell';
import DayCell from './DayCell';
import './styles.scss';

const propTypes = {
  currentWeekDates: PropTypes.arrayOf(momentPropTypes.momentObj).isRequired,
  event: PropTypes.array.isRequired,

  holidayBreaks: PropTypes.array,
  isEmbedded: PropTypes.bool,
  containerElement: PropTypes.func,
};

const defaultProps = {
  holidayBreaks: [],
  initialWeek: moment(),
  monthFooterElement: null,
  eventsDetails: null,
  isEmbedded: false,
  containerElement: null,
};

function WeekEventsRow({
  event,
  currentWeekDates,
  holidayBreaks,
  isEmbedded,
  containerElement,
}) {
  return (
    <div styleName="row">
      <EventTitleCell
        event={event}
        isEmbedded={isEmbedded}
        containerElement={containerElement}
      />

      {currentWeekDates.map(weekDay => {
        const isHoliday = _.isEmpty(holidayBreaks)
          ? false
          : _.some(holidayBreaks, holiday =>
              moment(weekDay).isBetween(
                holiday.fromDate,
                holiday.toDate,
                null,
                '[]',
              ),
            );

        return (
          <DayCell
            key={weekDay.format('DD-MM-YYYY')}
            weekDay={weekDay}
            event={event}
            isHoliday={isHoliday}
          />
        );
      })}
    </div>
  );
}

WeekEventsRow.propTypes = propTypes;
WeekEventsRow.defaultProps = defaultProps;

export default WeekEventsRow;
