/**
 * DatePicker
 */

import PropTypes from 'prop-types';

import React from 'react';
import LocaleUtils from 'react-day-picker/moment';
import blacklist from 'blacklist';
import _ from 'lodash';
import { withProps } from 'recompose';

import DayPicker, {
  DateUtils,
  getNormalizedModifiers,
  getScopedModifiers,
} from './ReactDayPicker';
import './styles.scss';
import moment from 'moment/moment';

class DatePicker extends React.Component {
  isDaySelected = day => {
    const { daysList } = this.props;
    if (!_.isArray(daysList)) return false;

    return daysList.some(dayFromProps =>
      DateUtils.isSameDay(dayFromProps, day),
    );
  };

  handleDayClick = (clickedDay, modifiers, e) => {
    const { selected, disabled } = getNormalizedModifiers(modifiers);
    if (disabled) return;

    if (this.props.onDayClick) {
      this.props.onDayClick(e, clickedDay, { selected, disabled });
      return;
    }

    const { daysList, onChange } = this.props;

    if (_.isArray(daysList)) {
      const newDaysList = selected
        ? daysList.filter(day => !DateUtils.isSameDay(clickedDay, day))
        : [...daysList, clickedDay];
      onChange(newDaysList);
    }
  };

  disabledDays = day => {
    const { enableOutsideDays, disabledDays } = this.props;
    const disableIfOutside = !enableOutsideDays && DateUtils.isPastDay(day);
    return disableIfOutside || (disabledDays ? disabledDays(day) : false);
  };

  render() {
    const { daysList, selectedDays, modifiers } = this.props;
    const finalSelectedDays = daysList || selectedDays || this.isDaySelected;
    const finalModifiers = _.isObject(modifiers)
      ? getScopedModifiers(modifiers)
      : null;
    return (
      <DayPicker
        {...blacklist(this.props, 'daysList')}
        modifiers={finalModifiers}
        disabledDays={this.disabledDays}
        selectedDays={finalSelectedDays}
        onDayClick={this.handleDayClick}
        localeUtils={LocaleUtils}
      />
    );
  }
}

DatePicker.propTypes = {
  onChange: PropTypes.func.isRequired,

  daysList: PropTypes.array,
  selectedDays: PropTypes.func,
  disabledDays: PropTypes.func,
  enableOutsideDays: PropTypes.bool,
  onDayClick: PropTypes.func,
};

DatePicker.defaultProps = {
  onChange: _.noop,
  daysList: null,
  selectedDays: null,
  disabledDays: DateUtils.isPastDay,
  enableOutsideDays: true,
  onDayClick: null,
};

export default withProps(ownProps => {
  let { daysList, onChange, format } = ownProps;

  if (_.isString(format)) {
    onChange = daysList => {
      return ownProps.onChange(_.map(daysList, d => moment(d).format(format)));
    };

    if (!_.isEmpty(daysList)) {
      daysList = _.map(daysList, day => {
        if (_.isEmpty(day) || _.isDate(day)) return day;

        return moment(day, format).toDate();
      });
    }
  }

  return {
    daysList,
    onChange,
  };
})(DatePicker);
