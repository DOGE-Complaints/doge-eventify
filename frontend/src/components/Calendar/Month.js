/**
 * CalendarMonth
 */

import PropTypes from 'prop-types';

import React from 'react';
import momentPropTypes from 'react-moment-proptypes';
import Moment from 'moment';
import { extendMoment } from 'moment-range';

import _ from 'lodash';

import Week from './Week';
import './styles.scss';

const propTypes = {
  current: momentPropTypes.momentObj.isRequired,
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
  inIframe: false,
  isEmbedded: false,
  containerElement: null,
};

const moment = extendMoment(Moment);
const getWeeksOfMonth = month => {
  const returnValue = [];
  const start = month.clone().startOf('month');
  const end = month.clone().endOf('month');
  const range = moment.range(start, end);

  for (const week of range.by('weeks')) {
    returnValue.push(week);
  }

  return returnValue;
};

class CalendarMonth extends React.PureComponent {
  render() {
    const {
      current,
      events,
      formatColorMap,
      isDayDisabled,
      event,
      isEmbedded,
      containerElement,
    } = this.props;
    const weeks = getWeeksOfMonth(current);

    return (
      <div styleName="month">
        <div styleName="month__week-days">
          {_.range(1, 8).map(weekDay => (
            <div key={weekDay} styleName="month__week-days__item">
              {moment.weekdaysShort(false, weekDay)}
            </div>
          ))}
        </div>
        <div styleName="month__weeks">
          {weeks.map(week => (
            <Week
              key={week.toString()}
              week={week}
              events={events}
              formatColorMap={formatColorMap}
              isDayDisabled={isDayDisabled}
              event={event}
              isEmbedded={isEmbedded}
              containerElement={containerElement}
            />
          ))}
        </div>
      </div>
    );
  }
}

CalendarMonth.propTypes = propTypes;
CalendarMonth.defaultProps = defaultProps;

export default CalendarMonth;
