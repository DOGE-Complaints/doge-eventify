/**
 * MobileFilterDatesPickerScreen
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Field, Fields, getFormValues, change } from 'redux-form';
import { createSelector, createStructuredSelector } from 'reselect';
import { connect } from 'react-redux';
import _ from 'lodash';

import { dateTime } from 'commonMessages';
import { DateRangePicker, DatePicker } from 'components/DatePicker';
import Screen from './components/Screen';
import Section from './components/Section';
import Radio from './components/Radio';
import './styles.scss';

const propTypes = {
  showSpecificDatesPicker: PropTypes.func.isRequired,
  showDateRangePicker: PropTypes.func.isRequired,

  showSpecificDates: PropTypes.bool,
};
const defaultProps = {
  showSpecificDates: false,
};

class MobileFilterDatesPickerScreen extends React.PureComponent {
  renderDateRangePicker = ({ dateFrom, dateTo }) => {
    const parsedValue = {
      from: dateFrom.input.value || null,
      to: dateTo.input.value || null,
    };
    const onChange = ({ from, to }) => {
      dateFrom.input.onChange(from);
      dateTo.input.onChange(to);
    };
    return (
      <DateRangePicker
        onChange={onChange}
        from={parsedValue.from}
        to={parsedValue.to}
        withMobileNavBar
        format="YYYY-MM-DD"
      />
    );
  };

  renderDatePicker = ({ input }) => {
    return (
      <DatePicker
        onChange={input.onChange}
        daysList={input.value || []}
        numberOfMonths={2}
        enableOutsideDays={false}
        format="YYYY-MM-DD"
        withMobileNavBar
      />
    );
  };

  render() {
    const {
      showSpecificDates,
      showSpecificDatesPicker,
      showDateRangePicker,
    } = this.props;

    return (
      <Screen>
        <Section>
          <div styleName="date-picker-types">
            <div styleName="date-picker-types__item">
              <Radio
                label={dateTime.period}
                onChange={e => {
                  if (e.target.checked) {
                    showDateRangePicker();
                  }
                }}
                name="date-picker-type"
                value="period"
                checked={!showSpecificDates}
              />
            </div>
            <div styleName="date-picker-types__item">
              <Radio
                label={dateTime.specificDates}
                onChange={e => {
                  if (e.target.checked) {
                    showSpecificDatesPicker();
                  }
                }}
                name="date-picker-type"
                value="specificDates"
                checked={showSpecificDates}
              />
            </div>
          </div>

          <div styleName="date-picker-wrap">
            {showSpecificDates ? (
              <Field name="specificDates" component={this.renderDatePicker} />
            ) : (
              <Fields
                names={['dateFrom', 'dateTo']}
                component={this.renderDateRangePicker}
              />
            )}
          </div>
        </Section>
      </Screen>
    );
  }
}

MobileFilterDatesPickerScreen.propTypes = propTypes;
MobileFilterDatesPickerScreen.defaultProps = defaultProps;

const showSpecificDatesSelector = createSelector(
  getFormValues('filter'),
  (formValues = {}) => {
    return _.get(formValues, 'showSpecificDates', false);
  },
);

export default connect(
  createStructuredSelector({
    showSpecificDates: showSpecificDatesSelector,
  }),
  dispatch => ({
    showSpecificDatesPicker: () =>
      dispatch(change('filter', 'showSpecificDates', true)),
    showDateRangePicker: () =>
      dispatch(change('filter', 'showSpecificDates', false)),
  }),
)(MobileFilterDatesPickerScreen);
