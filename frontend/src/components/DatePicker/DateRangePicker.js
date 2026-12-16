/**
 * DateRangePicker
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import moment from 'moment';
import _ from 'lodash';
import { compose, withProps } from 'recompose';

import { dateTime } from 'commonMessages';
import Checkbox from 'components/Checkbox';
import { Row, Col } from 'components/Grid';
import DayPicker, { DateUtils, getNormalizedModifiers } from './ReactDayPicker';
import styles from './styles.scss';

class DateRangePicker extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      enteredTo: null, // Keep track of the last day for mouseEnter.
      withoutEnd: false,
      withoutStart: false,
    };
  }

  UNSAFE_componentWillMount() {
    this.today = new Date();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { withoutStart, withoutEnd } = this.state;
    const { from, to, withCheckboxes } = this.props;

    if (
      !withCheckboxes &&
      (withoutStart !== nextProps.withoutStart ||
        withoutEnd !== nextProps.withoutEnd)
    ) {
      this.setState({
        withoutStart: nextProps.withoutStart,
        withoutEnd: nextProps.withoutEnd,
        enteredTo: null,
      });
    }

    if (
      (from || to) &&
      ((!nextProps.from && !nextProps.to) ||
        (!nextProps.from && withoutEnd) ||
        (!nextProps.to && withoutStart))
    ) {
      this.resetState();
    }
  }

  getBoundsState = () => {
    const { withCheckboxes } = this.props;
    const stateSource = withCheckboxes ? this.state : this.props;

    return {
      withoutStart: stateSource.withoutStart && !stateSource.withoutEnd,
      withoutEnd: stateSource.withoutEnd && !stateSource.withoutStart,
    };
  };

  getCurrentRange = () => {
    const { from, to } = this.props;
    const { enteredTo } = this.state;

    return {
      from: from || (to ? enteredTo : null),
      to: to || (from ? enteredTo : null),
    };
  };

  handleDayClick = (day, modifiers) => {
    const { disabled } = getNormalizedModifiers(modifiers);
    const { from, to, onChange } = this.props;
    const { withoutStart, withoutEnd } = this.getBoundsState();

    if (disabled) {
      onChange({
        from: null,
        to: null,
      });

      return;
    }

    if (!withoutStart && !withoutEnd && from && to) {
      onChange({
        from: day,
        to: null,
      });

      return;
    }

    if (DateUtils.isSameDay(day, from)) {
      onChange({
        from: null,
        to,
      });
    } else if (DateUtils.isSameDay(day, to)) {
      onChange({
        from,
        to: null,
      });
    } else if (withoutStart) {
      onChange({
        from: null,
        to: day,
      });
    } else if (withoutEnd) {
      onChange({
        from: day,
        to: null,
      });
    } else {
      const parsedFrom = moment(from);
      const parsedTo = moment(to);
      const toDateIsValid = parsedTo.isValid();
      const fromDateIsValid = parsedFrom.isValid();
      const rangeIsValid = toDateIsValid && fromDateIsValid;
      const isSelectingFirstDay = !fromDateIsValid && !rangeIsValid;
      let nextFrom = isSelectingFirstDay ? day : from;
      let nextTo = isSelectingFirstDay ? to : day;

      if (moment(nextFrom).isAfter(nextTo)) {
        // swap from-to values
        [nextFrom, nextTo] = [nextTo, nextFrom];
      }

      onChange({
        from: nextFrom,
        to: nextTo,
      });
    }

    this.setState({
      enteredTo: null,
    });
  };

  handleDayMouseEnter = day => {
    const { from, to } = this.props;
    const { withoutStart, withoutEnd } = this.getBoundsState();

    // if (!isSelectingFirstDay(from, to, day) && !(withoutStart || withoutEnd)) {
    if ((!from || !to) && !(withoutStart || withoutEnd)) {
      this.setState({
        enteredTo: day,
      });
    }
  };

  handleMouseLeave = () => {
    this.setState({
      enteredTo: null,
    });
  };

  handleWithoutEndChange = e => {
    this.props.onChange({
      from: this.props.from,
      to: null,
    });

    this.setState({
      withoutStart: false,
      withoutEnd: e.target.checked,
      enteredTo: null,
    });
  };

  handleWithoutStartChange = e => {
    this.props.onChange({
      from: null,
      to: this.props.to,
    });

    this.setState({
      withoutStart: e.target.checked,
      withoutEnd: false,
    });
  };

  resetState = () => {
    this.setState({
      withoutStart: false,
      withoutEnd: false,
      enteredTo: null,
    });
  };

  selectedDays = day => DateUtils.isDayInRange(day, this.getCurrentRange());

  disabledDays = day => {
    const { withoutEnd } = this.getBoundsState();
    const { from, enableOutsideDays } = this.props;

    return (
      (!withoutEnd && from && moment(day).isBefore(from, 'day')) ||
      (!enableOutsideDays && DateUtils.isPastDay(day))
    );
  };

  render() {
    const {
      withCheckboxes,
      enableOutsideDays,
      intl: { formatMessage },
    } = this.props;
    const { withoutStart, withoutEnd } = this.getBoundsState();
    const { from, to } = this.getCurrentRange();
    let initialMonth = from || to || this.today;
    if (!_.isDate(initialMonth)) initialMonth = new Date(initialMonth);
    const otherPickerProps = _.omit(this.props, [
      'intl',
      'withoutStart',
      'withoutEnd',
      'withCheckboxes',
    ]);
    const periodWithoutEndDateMsg = formatMessage(
      dateTime.periodWithoutEndDate,
    );
    const periodWithoutStartDateMsg = formatMessage(
      dateTime.periodWithoutStartDate,
    );
    const fromMonth = enableOutsideDays ? null : this.today;

    return (
      <div onMouseLeave={this.handleMouseLeave}>
        <DayPicker
          {...otherPickerProps}
          styleName="datepicker-range"
          numberOfMonths={this.props.numberOfMonths}
          initialMonth={initialMonth}
          fromMonth={fromMonth}
          selectedDays={this.selectedDays}
          disabledDays={this.disabledDays}
          modifiers={{
            [styles.from]: day => DateUtils.isSameDay(day, from),
            [styles.to]: day => DateUtils.isSameDay(day, to),
          }}
          onDayClick={this.handleDayClick}
          onDayMouseEnter={this.handleDayMouseEnter}
        />

        {withCheckboxes && (
          <Row style={{ marginTop: 8 }}>
            <Col xs={6}>
              <Checkbox
                name="dateRangeWithoutEnd"
                label={periodWithoutEndDateMsg}
                checked={withoutEnd}
                onChange={this.handleWithoutEndChange}
              />
            </Col>
            <Col xs={6}>
              <Checkbox
                name="dateRangeWithoutStart"
                label={periodWithoutStartDateMsg}
                checked={withoutStart}
                onChange={this.handleWithoutStartChange}
              />
            </Col>
          </Row>
        )}
      </div>
    );
  }
}

DateRangePicker.propTypes = {
  intl: intlShape.isRequired,
  onChange: PropTypes.func.isRequired,

  from: PropTypes.object,
  to: PropTypes.object,
  enableOutsideDays: PropTypes.bool,
  numberOfMonths: PropTypes.number,
  withoutStart: PropTypes.bool,
  withoutEnd: PropTypes.bool,
  withCheckboxes: PropTypes.bool,
};

DateRangePicker.defaultProps = {
  onChange: () => {},
  from: null,
  to: null,
  enableOutsideDays: false,
  numberOfMonths: 2,
  withoutStart: false,
  withoutEnd: false,
  withCheckboxes: false,
};

export default compose(
  injectIntl,
  withProps(ownProps => {
    let { from, to, onChange, format } = ownProps;

    if (_.isString(format)) {
      onChange = ({ from, to }) => {
        let finalFrom = from;
        let finalTo = to;
        if (_.isDate(from)) {
          finalFrom = moment(from).format(format);
        }
        if (_.isDate(to)) {
          finalTo = moment(to).format(format);
        }
        return ownProps.onChange({ from: finalFrom, to: finalTo });
      };

      if (_.isString(ownProps.from)) {
        const parsedFrom = moment(ownProps.from, format);
        from = parsedFrom.isValid() ? parsedFrom.toDate() : null;
      }

      if (_.isString(ownProps.to)) {
        const parsedTo = moment(ownProps.to, format);
        to = parsedTo.isValid() ? parsedTo.toDate() : null;
      }
    }

    return {
      from,
      to,
      onChange,
    };
  }),
)(DateRangePicker);
