/**
 * CalendarMobileMonth
 */

import PropTypes from 'prop-types';

import React from 'react';
import moment from 'moment';
import _ from 'lodash';

import Navbar from 'components/DatePicker/Navbar';
import { ReactDayPicker as DayPicker } from 'components/DatePicker';
import MobileDay from './MobileDay';
import './styles.scss';

const propTypes = {
  formatColorMap: PropTypes.object.isRequired,
  onMonthChange: PropTypes.func.isRequired,
  isDayDisabled: PropTypes.func.isRequired,

  events: PropTypes.object,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  events: null,
  inIframe: false,
  isEmbedded: false,
};

class CalendarMobileMonth extends React.PureComponent {
  renderDay = date => {
    const { events, formatColorMap, isDayDisabled, isEmbedded } = this.props;
    const day = moment(date);
    const dayEvents = _.get(events, day.format('YYYY-MM-DD'), []);
    return (
      <MobileDay
        key={date.toString()}
        day={day}
        events={dayEvents}
        formatColorMap={formatColorMap}
        disabled={isDayDisabled(day)}
        isEmbedded={isEmbedded}
      />
    );
  };

  render() {
    const { onMonthChange } = this.props;
    const today = moment().startOf('day');
    return (
      <div styleName="mobile-month">
        <DayPicker
          navbarElement={<Navbar />}
          enableOutsideDays={false}
          fromMonth={new Date()}
          onMonthChange={onMonthChange}
          renderDay={this.renderDay}
          modifiers={{
            today: day => today.isSame(moment(day).startOf('day')),
          }}
          modifiersStyles={{
            today: {
              fontWeight: 'bold',
              color: '#BB6ADF',
            },
          }}
        />
      </div>
    );
  }
}

CalendarMobileMonth.propTypes = propTypes;
CalendarMobileMonth.defaultProps = defaultProps;

export default CalendarMobileMonth;
