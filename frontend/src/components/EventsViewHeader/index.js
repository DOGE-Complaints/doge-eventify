/**
 * EventsViewHeader
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import moment from 'moment';
import { Field, Fields } from 'redux-form';
import _ from 'lodash';
import cx from 'classnames';

import {
  EventAudienceEnum,
  AgeCategoryEnum,
  AdultPresenceEnum,
} from 'core/evt-enums';
import Checkbox from 'components/Checkbox';
import EvtSelectbox from 'components/EvtSelectbox';
import DayTimeTable from 'components/DayTimeTable';
import { DateRangePicker, DatePicker } from 'components/DatePicker';
import SearchAutosuggest from 'components/SearchAutosuggest';
import Dropdown from 'components/Dropdown';
import langs from 'constants/langs';
import { phrases, words, dateTime } from 'commonMessages';
import * as dateUtils from 'utils/dateUtils';
import './styles.scss';

const allLangs = langs.all();

const propTypes = {
  intl: intlShape.isRequired,

  updateEvents: PropTypes.func,
  style: PropTypes.object,
  fixed: PropTypes.bool,
  autosuggestFilterString: PropTypes.string,
  openSuggestionInNewTab: PropTypes.bool,
  uiConfig: PropTypes.oneOfType([PropTypes.bool, PropTypes.object]),
};
const defaultProps = {
  updateEvents: _.noop,
  style: null,
  fixed: false,
  autosuggestFilterString: '',
  openSuggestionInNewTab: false,
  uiConfig: false,
};

const getUIConfigVal = (uiConfig, prop) => {
  return _.isBoolean(uiConfig) || _.get(uiConfig, prop, true);
};

class EventsViewHeader extends React.PureComponent {
  renderDaysTime = ({ input }) => {
    const { value, onChange } = input;
    const parsedValue = _.isArray(value) ? value : [];
    const clearValue = () => onChange([]);
    return (
      <Dropdown
        triggerLabelIntl={dateTime.daysAndTime}
        triggerCount={parsedValue.length}
        caption={this.props.intl.formatMessage(dateTime.weekDaysAndHours)}
        onClear={clearValue}
        onClose={this.props.updateEvents}
      >
        <DayTimeTable checkedArr={parsedValue} onChange={onChange} />
      </Dropdown>
    );
  };

  renderAudience = ({ value, onChange }) => (
    <div styleName="audience-container">
      {EventAudienceEnum.enumValues.map(audience => {
        const categoriesNames = audience.categories.map(c => c.name);
        const active = categoriesNames.every(cat => value.includes(cat));
        const styleName = cx('audience-btn', {
          'audience-btn--active': active,
        });
        const handleChange = () => {
          let newValue;
          if (active) {
            newValue = value.filter(v => !categoriesNames.includes(v));
          } else {
            newValue = _.uniq(value.concat(categoriesNames));
          }
          onChange(newValue);
        };
        return (
          <button
            key={audience.name}
            type="button"
            styleName={styleName}
            onClick={handleChange}
          >
            <FormattedMessage {...audience.translate} />
          </button>
        );
      })}
    </div>
  );

  renderAgeCategories = ({ input, labelIntl }) => {
    const { formatMessage } = this.props.intl;
    const { value, onChange } = input;
    const parsedValue = _.isArray(value) ? value : [];
    const clearValue = () => onChange([]);
    const handleChange = e => {
      const targetVal = e.target.value;
      return e.target.checked
        ? onChange(parsedValue.concat(targetVal))
        : onChange(_.without(parsedValue, targetVal));
    };
    return (
      <Dropdown
        triggerLabelIntl={labelIntl}
        triggerCount={parsedValue.length}
        onClear={clearValue}
        onClose={this.props.updateEvents}
      >
        <div>
          {this.renderAudience({ value: parsedValue, onChange })}

          {AgeCategoryEnum.enumValues.map(enumVal => {
            const checked = value.includes(enumVal.name);
            return (
              <div key={enumVal.name} styleName="checkbox-container">
                <Checkbox
                  name={`${input.name}_${enumVal.name}`}
                  label={formatMessage(enumVal.translate)}
                  checked={checked}
                  value={enumVal.name}
                  onChange={handleChange}
                />
              </div>
            );
          })}
        </div>
      </Dropdown>
    );
  };

  renderEnumCheckboxes = ({ input, labelIntl, enumValues }) => {
    const { formatMessage } = this.props.intl;
    const { value, onChange } = input;
    const parsedValue = _.isArray(value) ? value : [];
    const clearValue = () => onChange([]);
    const handleChange = e => {
      const targetVal = e.target.value;
      return e.target.checked
        ? onChange(parsedValue.concat(targetVal))
        : onChange(_.without(parsedValue, targetVal));
    };
    return (
      <Dropdown
        triggerLabelIntl={labelIntl}
        triggerCount={parsedValue.length}
        onClear={clearValue}
        onClose={this.props.updateEvents}
      >
        {enumValues.map(enumVal => {
          const checked = value.includes(enumVal.name);
          return (
            <div key={enumVal.name} styleName="checkbox-container">
              <Checkbox
                name={`${input.name}_${enumVal.name}`}
                label={formatMessage(enumVal.translate)}
                checked={checked}
                value={enumVal.name}
                onChange={handleChange}
              />
            </div>
          );
        })}
      </Dropdown>
    );
  };

  renderLanguages = ({ input, labelIntl }) => {
    const { onChange, value } = input;
    const parsedValue = _.isArray(value) ? value : [];
    const handleClear = () => onChange(null);
    const handleSelect = v => onChange(parsedValue.concat(v));
    const handleUnselect = option => {
      onChange(parsedValue.filter(o => o.code !== option.code));
    };
    return (
      <EvtSelectbox
        titleIntl={labelIntl}
        options={allLangs}
        selected={parsedValue}
        onApply={this.props.updateEvents}
        onClear={handleClear}
        onSelect={handleSelect}
        onUnselect={handleUnselect}
        onBlur={this.props.updateEvents}
        searchKeys={['name', 'local', 'code']}
        getOptionValue={option => option.code}
        getOptionLabel={option => option.local}
        embeddedVariant
      />
    );
  };

  renderPeriod = ({
    dateFrom,
    dateTo,
    specificDates,
    showSpecificDates,
    noEndDate,
    noStartDate,
    labelIntl,
  }) => {
    const showSpecificDatesChecked = Boolean(showSpecificDates.input.value);
    const specificDatesValue = specificDates.input.value || [];
    const parsedValue = {
      from: dateFrom.input.value || null,
      to: dateTo.input.value || null,
    };
    const onChange = ({ from: originalFrom, to: originalTo }) => {
      let from = _.isDate(originalFrom)
        ? moment(originalFrom).format('YYYY-MM-DD')
        : originalFrom;
      let to = _.isDate(originalTo)
        ? moment(originalTo).format('YYYY-MM-DD')
        : originalTo;
      dateFrom.input.onChange(from);
      dateTo.input.onChange(to);
    };
    const clearNoStartNoEndDateCheckbox = () => {
      noStartDate.input.onChange(false);
      noEndDate.input.onChange(false);
    };
    const clearValue = () => {
      onChange({ from: null, to: null });
      specificDates.input.onChange([]);
      clearNoStartNoEndDateCheckbox();
    };
    const now = new Date();
    const setToday = () => {
      onChange({
        from: now,
        to: now,
      });
      clearNoStartNoEndDateCheckbox();
    };
    const setTomorrow = () => {
      const tomorrow = dateUtils.getTomorrow();
      onChange({
        from: tomorrow,
        to: tomorrow,
      });
      clearNoStartNoEndDateCheckbox();
    };
    const setWeek = () => {
      onChange(dateUtils.getWeekRange());
      clearNoStartNoEndDateCheckbox();
    };
    const setWeekend = () => {
      onChange(dateUtils.getWeekendRange());
      clearNoStartNoEndDateCheckbox();
    };
    const setMonth = () => {
      onChange(dateUtils.getMonthRange());
      clearNoStartNoEndDateCheckbox();
    };
    const setNextWeekend = () => {
      onChange(dateUtils.getNextWeekendRange());
      clearNoStartNoEndDateCheckbox();
    };
    const setNextWeek = () => {
      onChange(dateUtils.getNextWeekRange());
      clearNoStartNoEndDateCheckbox();
    };
    const setNextMonth = () => {
      onChange(dateUtils.getNextMonthRange());
      clearNoStartNoEndDateCheckbox();
    };
    let withoutCount = true;
    let triggerCount = 0;
    let triggerLabel = null;
    let triggerLabelIntl = labelIntl;

    if (!showSpecificDatesChecked && (parsedValue.from || parsedValue.to)) {
      const momentFrom = moment(parsedValue.from);
      const formattedFrom = momentFrom.isValid()
        ? momentFrom.format('DD/MM/YYYY')
        : '...';
      const momentTo = moment(parsedValue.to);
      const formattedTo = momentTo.isValid()
        ? momentTo.format('DD/MM/YYYY')
        : '...';
      triggerLabel = `${formattedFrom} — ${formattedTo}`;
      triggerLabelIntl = null;
    } else if (showSpecificDatesChecked) {
      withoutCount = false;
      triggerCount = specificDatesValue.length;
      triggerLabelIntl = dateTime.dates;
    }

    return (
      <Dropdown
        triggerLabelIntl={triggerLabelIntl}
        triggerLabel={triggerLabel}
        onClear={clearValue}
        withoutCount={withoutCount}
        triggerCount={triggerCount}
        onClose={this.props.updateEvents}
      >
        <div styleName="period-presets">
          <div styleName="period-presets_row">
            <div styleName="period-presets_col">
              <button
                disabled={showSpecificDatesChecked}
                styleName="period-preset_btn"
                type="button"
                onClick={setToday}
              >
                <FormattedMessage {...dateTime.today} />
              </button>
              <br />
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
              <br />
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
              <br />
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
              <br />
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
        </div>
        {showSpecificDatesChecked ? (
          <DatePicker
            onChange={specificDates.input.onChange}
            daysList={specificDatesValue}
            numberOfMonths={2}
            enableOutsideDays={false}
            format="YYYY-MM-DD"
          />
        ) : (
          <DateRangePicker
            onChange={onChange}
            from={parsedValue.from}
            to={parsedValue.to}
            withoutStart={Boolean(noStartDate.input.value)}
            withoutEnd={Boolean(noEndDate.input.value)}
            format="YYYY-MM-DD"
          />
        )}
        <div styleName="period-checkboxes">
          <div styleName="period-checkbox">
            <Checkbox
              checked={!showSpecificDatesChecked}
              name="specificDatesCheckbox"
              onChange={e => {
                showSpecificDates.input.onChange(!e.target.checked);
                if (!e.target.checked) {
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
              labelIntl={dateTime.period}
            />
          </div>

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

  renderSearch = ({ input, labelIntl }) => {
    const {
      updateEvents,
      autosuggestFilterString,
      openSuggestionInNewTab,
    } = this.props;

    const clearValue = () => {
      input.onChange(null);
      // TODO: remove delay
      _.delay(updateEvents, 100);
    };

    return (
      <SearchAutosuggest
        name={input.name}
        placeholderIntl={labelIntl}
        onClear={clearValue}
        value={input.value || ''}
        onChange={input.onChange}
        onApply={updateEvents}
        onUpdate={updateEvents}
        overlayContainer={this.headerParentNode}
        filterString={autosuggestFilterString}
        openSuggestionInNewTab={openSuggestionInNewTab}
      />
    );
  };

  storeHeaderRef = headerNode => {
    if (_.isElement(headerNode)) {
      this.headerNode = headerNode;
      this.headerParentNode = headerNode.parentNode;
    }
  };

  render() {
    const { fixed, uiConfig } = this.props;
    const headerStyleName = cx('header', {
      'header--fixed': fixed,
    });

    const showDatePeriod = getUIConfigVal(uiConfig, 'showDatePeriod');
    const showWeekDays = getUIConfigVal(uiConfig, 'showWeekDays');
    const showLanguages = getUIConfigVal(uiConfig, 'showLanguages');
    const showAdultPresence = getUIConfigVal(uiConfig, 'showAdultPresence');
    const showAgeCategories = getUIConfigVal(uiConfig, 'showAgeCategories');

    return (
      <div
        styleName={headerStyleName}
        style={this.props.style}
        ref={this.storeHeaderRef}
      >
        <div styleName="row">
          <div styleName="search-column">
            <Field
              name="searchQuery"
              component={this.renderSearch}
              labelIntl={phrases.titleAndDescription}
            />
          </div>

          {showDatePeriod && (
            <div styleName="column period-column">
              <Fields
                labelIntl={dateTime.dates}
                names={[
                  'dateFrom',
                  'dateTo',
                  'showSpecificDates',
                  'specificDates',
                  'noEndDate',
                  'noStartDate',
                ]}
                component={this.renderPeriod}
              />
            </div>
          )}

          {showWeekDays && (
            <div styleName="column">
              <Field name="daysTime" component={this.renderDaysTime} />
            </div>
          )}

          {showAgeCategories && (
            <div styleName="column">
              <Field
                name="ageCategories"
                labelIntl={phrases.ageCategories}
                component={this.renderAgeCategories}
              />
            </div>
          )}

          {showAdultPresence && (
            <div styleName="column">
              <Field
                name="adultPresence"
                labelIntl={phrases.adultPresence}
                enumValues={AdultPresenceEnum.enumValues}
                component={this.renderEnumCheckboxes}
              />
            </div>
          )}

          {showLanguages && (
            <div styleName="column lang-column">
              <Field
                name="languages"
                labelIntl={words.languages}
                component={this.renderLanguages}
                format={v => {
                  if (_.isNil(v)) return [];
                  return _.map(v, code => langs.findBy('code', code));
                }}
                parse={v => _.map(v, 'code')}
              />
            </div>
          )}
        </div>
      </div>
    );
  }
}

EventsViewHeader.propTypes = propTypes;
EventsViewHeader.defaultProps = defaultProps;

export default injectIntl(EventsViewHeader);
