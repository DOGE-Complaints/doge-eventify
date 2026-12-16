import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import moment from 'moment';
import { Fields } from 'redux-form';

import { dateTime } from 'commonMessages';
import * as dateUtils from 'utils/dateUtils';
import Checkbox from 'components/Checkbox';
import Dropdown from 'components/Dropdown';
import { DateRangePicker, DatePicker } from 'components/DatePicker';

import './period.scss';

const propTypes = {
  onUpdate: PropTypes.func,
  labelIntl: PropTypes.object,
  fieldNames: PropTypes.object,
};

const defaultProps = {
  onUpdate: null,
  labelIntl: dateTime.period,
  fieldNames: {
    dateFrom: 'dateFrom',
    dateTo: 'dateTo',
    showSpecificDates: 'showSpecificDates',
    specificDates: 'specificDates',
    noEndDate: 'noEndDate',
    noStartDate: 'noStartDate',
  },
};

class FilterToolBarPeriod extends React.PureComponent {
  renderPeriod = ({ labelIntl, ...fields }) => {
    const dateVars = {};
    Object.keys(this.props.fieldNames).map(key => {
      dateVars[key] = fields[this.props.fieldNames[key]];
    });
    const {
      dateFrom,
      dateTo,
      specificDates,
      showSpecificDates,
      noEndDate,
      noStartDate,
    } = dateVars;
    const showSpecificDatesChecked = Boolean(showSpecificDates.input.value);
    const specificDatesValue = specificDates.input.value || [];
    const parsedValue = {
      from: dateFrom.input.value || null,
      to: dateTo.input.value || null,
    };
    const onChange = ({ from, to }) => {
      dateFrom.input.onChange(from);
      dateTo.input.onChange(to);
    };
    const clearValue = () => {
      onChange({ from: null, to: null });
      specificDates.input.onChange([]);
    };
    const now = new Date();
    const setToday = () =>
      onChange({
        from: now,
        to: now,
      });
    const setTomorrow = () => {
      const tomorrow = dateUtils.getTomorrow();
      onChange({
        from: tomorrow,
        to: tomorrow,
      });
    };
    const setWeek = () => onChange(dateUtils.getWeekRange());
    const setWeekend = () => onChange(dateUtils.getWeekendRange());
    const setMonth = () => onChange(dateUtils.getMonthRange());
    const setNextWeekend = () => onChange(dateUtils.getNextWeekendRange());
    const setNextWeek = () => onChange(dateUtils.getNextWeekRange());
    const setNextMonth = () => onChange(dateUtils.getNextMonthRange());
    let triggerLabel = null;
    let triggerLabelIntl = labelIntl;
    let fillTrigger = false;
    let withoutCount = true;
    let triggerCount = 0;
    if (!showSpecificDatesChecked && (parsedValue.from || parsedValue.to)) {
      fillTrigger = true;
      const momentFrom = moment(parsedValue.from);
      const formattedFrom = momentFrom.isValid()
        ? momentFrom.format('DD/MM/YYYY')
        : '';
      const momentTo = moment(parsedValue.to);
      const formattedTo = momentTo.isValid()
        ? momentTo.format('DD/MM/YYYY')
        : '';
      triggerLabel = `${formattedFrom} — ${formattedTo}`;
      triggerLabelIntl = null;
    } else if (showSpecificDatesChecked) {
      withoutCount = false;
      fillTrigger = specificDatesValue.length > 0;
      triggerCount = specificDatesValue.length;
      triggerLabelIntl = dateTime.specificDates;
    }

    return (
      <Dropdown
        triggerLabelIntl={triggerLabelIntl}
        triggerLabel={triggerLabel}
        fillTrigger={fillTrigger}
        onClear={clearValue}
        withoutCount={withoutCount}
        triggerCount={triggerCount}
        onClose={this.props.onUpdate}
      >
        <div styleName="period-presets">
          <div styleName="period-presets_col">
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setToday}
            >
              <FormattedMessage {...dateTime.today} />
            </button>
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setTomorrow}
            >
              <FormattedMessage {...dateTime.tomorrow} />
            </button>
          </div>
          <div styleName="period-presets_col">
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setWeekend}
            >
              <FormattedMessage {...dateTime.thisWeekend} />
            </button>
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setNextWeekend}
            >
              <FormattedMessage {...dateTime.nextWeekend} />
            </button>
          </div>
          <div styleName="period-presets_col">
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setWeek}
            >
              <FormattedMessage {...dateTime.thisWeek} />
            </button>
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setNextWeek}
            >
              <FormattedMessage {...dateTime.nextWeek} />
            </button>
          </div>
          <div styleName="period-presets_col">
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setMonth}
            >
              <FormattedMessage {...dateTime.thisMonth} />
            </button>
            <button
              disabled={showSpecificDatesChecked}
              styleName="period-preset_btn"
              type="button"
              onClick={setNextMonth}
            >
              <FormattedMessage {...dateTime.nextMonth} />
            </button>
          </div>
        </div>
        {showSpecificDatesChecked ? (
          <DatePicker
            onChange={specificDates.input.onChange}
            daysList={specificDatesValue}
            numberOfMonths={2}
            enableOutsideDays
            disabledDays={false}
          />
        ) : (
          <DateRangePicker
            onChange={onChange}
            from={parsedValue.from}
            to={parsedValue.to}
            enableOutsideDays
            withoutStart={Boolean(noStartDate.input.value)}
            withoutEnd={Boolean(noEndDate.input.value)}
          />
        )}
        <div styleName="period-checkboxes">
          <div styleName="period-checkbox">
            <Checkbox
              checked={showSpecificDatesChecked}
              name="specificDatesCheckbox"
              onChange={e => {
                showSpecificDates.input.onChange(e.target.checked);
                if (e.target.checked) {
                  noStartDate.input.onChange(false);
                  noEndDate.input.onChange(false);
                  onChange({
                    from: null,
                    to: null,
                  });
                } else {
                  specificDates.input.onChange([]);
                }
              }}
              labelIntl={dateTime.specificDates}
            />
          </div>
          <div styleName="period-checkbox">
            <Checkbox
              checked={
                !showSpecificDatesChecked && Boolean(noEndDate.input.value)
              }
              name="noEndDateCheckbox"
              disabled={showSpecificDatesChecked}
              onChange={e => {
                noEndDate.input.onChange(e.target.checked);
                if (e.target.checked) {
                  noStartDate.input.onChange(false);
                }
                onChange({
                  from: parsedValue.from,
                  to: null,
                });
              }}
              labelIntl={dateTime.noEndDate}
            />
          </div>
          <div styleName="period-checkbox">
            <Checkbox
              checked={
                !showSpecificDatesChecked && Boolean(noStartDate.input.value)
              }
              name="noStartDateCheckbox"
              disabled={showSpecificDatesChecked}
              onChange={e => {
                noStartDate.input.onChange(e.target.checked);
                if (e.target.checked) {
                  noEndDate.input.onChange(false);
                }
                onChange({
                  from: null,
                  to: e.target.checked ? parsedValue.to : null,
                });
              }}
              labelIntl={dateTime.noStartDate}
            />
          </div>
        </div>
      </Dropdown>
    );
  };
  render() {
    const fieldNames = this.props.fieldNames;
    const names = Object.keys(fieldNames).map(key => fieldNames[key]);

    return (
      <div styleName="column period-column">
        <Fields
          labelIntl={this.props.labelIntl}
          names={names}
          component={this.renderPeriod}
        />
      </div>
    );
  }
}

FilterToolBarPeriod.propTypes = propTypes;
FilterToolBarPeriod.defaultProps = defaultProps;

export default FilterToolBarPeriod;
