/**
 * WeeksTable
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';
import Immutable from 'seamless-immutable';
import {
  each,
  range,
  isString,
  identity,
  groupBy,
  toNumber,
  get,
} from 'lodash';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { FieldArray } from 'redux-form';

import Tooltip from 'components/Tooltip';
import Checkbox from 'components/Checkbox';
import FieldError from 'components/FieldError';
import { WeekDayEnum } from 'core/evt-enums';
import messages from './messages';
import './styles.scss';

class WeeksTable extends React.PureComponent {
  getValuesByWeekDays() {
    const { count, fields } = this.props;
    const values = fields.getAll();
    const groupedByDay = groupBy(values, 'weekDay');
    const groupedWeekDays = {};
    Object.keys(groupedByDay).forEach(weekDay => {
      const days = groupedByDay[weekDay];
      const all = days.length === count;
      const some = days.length > 0;
      groupedWeekDays[weekDay] = {
        all,
        some,
      };
    });
    return groupedWeekDays;
  }

  createNewValue(weekDayEnum, weekNumber) {
    return Immutable.from({
      weekDay: weekDayEnum.weekDay,
      weekNumber,
      title: this.props.intl.formatMessage(weekDayEnum.translate),
      timeRules: [{}],
    });
  }

  handleChangeCheckbox = (e, indeterminate) => {
    const { fields, count, disabled } = this.props;
    if (disabled) return;
    const values = fields.getAll();
    const checked = e.target.checked;
    const weekDay = toNumber(e.target.value);
    const weekDayEnum = WeekDayEnum.enumValues[weekDay - 1];
    if (checked && !indeterminate) {
      for (let weekNumber = 1; weekNumber <= count; weekNumber++) {
        // eslint-disable-line
        fields.push(this.createNewValue(weekDayEnum, weekNumber));
      }
    } else if (!checked || (checked && indeterminate)) {
      const newValue = values.filter(val => val.weekDay !== weekDay);
      fields.removeAll();
      each(newValue, fields.push);
    }
  };

  renderWeekRow = ({ fields, weekNumber }) => {
    const { intl, withCheckboxes, disabled } = this.props;
    const value = fields.getAll() || Immutable.from([]);
    const rowClassName =
      !withCheckboxes && weekNumber === 1 ? 'table-row--border' : 'table-row';

    return (
      <div styleName={rowClassName}>
        {WeekDayEnum.enumValues.map(weekDayEnum => {
          const weekDay = weekDayEnum.weekDay;
          const fieldIndex = value.findIndex(
            v => v.weekDay === weekDay && v.weekNumber === weekNumber,
          );
          const checked = fieldIndex >= 0;
          const inputName = `week_${weekNumber}_day_${weekDay}_checkbox`;
          const styleName = cx('table-cell--square', {
            'table-cell--active': checked,
          });
          const tooltip = <FormattedMessage {...weekDayEnum.translate} />;
          return (
            <Tooltip
              key={inputName}
              getTooltipContainer={identity}
              overlay={tooltip}
              size="small"
              type="dark"
            >
              <label styleName={styleName} htmlFor={inputName}>
                <input
                  type="checkbox"
                  id={inputName}
                  checked={checked}
                  disabled={disabled}
                  onChange={e => {
                    if (e.target.checked) {
                      fields.push(this.createNewValue(weekDayEnum, weekNumber));
                    } else {
                      fields.remove(fieldIndex);
                    }
                  }}
                />
                {intl.formatMessage(weekDayEnum.translate).slice(0, 1)}
              </label>
            </Tooltip>
          );
        })}
      </div>
    );
  };

  render() {
    const {
      fields,
      count,
      showLabel,
      meta,
      withCheckboxes,
      disabled,
    } = this.props;
    const { invalid, touched, error } = meta;
    const showError = invalid && touched && error;
    const valuesByWeekDays = this.getValuesByWeekDays();

    return (
      <div data-form-control>
        <div styleName="table">
          {withCheckboxes && (
            <div styleName="table-row">
              <div styleName="table-cell--label" />
              <div styleName="table-cell">
                <div styleName="table-row--border">
                  {WeekDayEnum.enumValues.map(weekDayEnum => {
                    const weekDay = weekDayEnum.weekDay;
                    const checked = get(
                      valuesByWeekDays,
                      [weekDay, 'all'],
                      false,
                    );
                    const indeterminate =
                      !checked &&
                      get(valuesByWeekDays, [weekDay, 'some'], false);
                    const name = `weekTableColCheckbox${weekDay}`;
                    return (
                      <div key={name} styleName="table-cell--square">
                        <div styleName="checkbox">
                          <Checkbox
                            name={name}
                            value={weekDay}
                            checked={checked}
                            indeterminate={indeterminate}
                            onChange={this.handleChangeCheckbox}
                            disabled={disabled}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          {range(count).map(index => {
            const weekNumber = index + 1;
            const labelTooltip = (
              <FormattedMessage
                {...messages[`occurenceTooltip${weekNumber}`]}
              />
            );
            return (
              <div styleName="table-row" key={weekNumber}>
                {showLabel && (
                  <Tooltip
                    getTooltipContainer={identity}
                    overlay={labelTooltip}
                    size="small"
                    type="dark"
                    noWrap
                  >
                    <div styleName="table-cell--label">
                      <FormattedMessage {...messages.occurence} /> {weekNumber}
                    </div>
                  </Tooltip>
                )}
                <div styleName="table-cell">
                  <div styleName="table">
                    <FieldArray
                      name={fields.name}
                      weekNumber={weekNumber}
                      component={this.renderWeekRow}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {showError && <FieldError>{error}</FieldError>}
      </div>
    );
  }
}

WeeksTable.propTypes = {
  intl: intlShape.isRequired,
  fields: PropTypes.object.isRequired,
  meta: PropTypes.object,
  count: PropTypes.number,
  showLabel: PropTypes.bool,
  withCheckboxes: PropTypes.bool,
  disabled: PropTypes.bool,
};

WeeksTable.defaultProps = {
  count: 1,
  showLabel: true,
  withCheckboxes: false,
  disabled: false,
  meta: null,
};

export default injectIntl(WeeksTable);
