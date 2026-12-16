import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { connect } from 'react-redux';
import {
  Field,
  Fields,
  formValueSelector,
  arrayInsert,
  arrayRemove,
  arraySplice,
  change,
} from 'redux-form';
import moment from 'moment';
import Immutable from 'seamless-immutable';
import { createSelector } from 'reselect';
import _ from 'lodash';

import Icon from 'components/Icon';
import TableBuilder from 'components/TableBuilder';
import renderInputText from 'components/InputText/render';
import timeMask from 'components/InputText/timeMask';
import { words, dateTime } from 'commonMessages';
import messages from '../messages';
import { makeSelectAddEventDefaultDuration } from '../selectors';
import { FORM_NAME } from '../constants';
import { timeValidate } from '../validation';
import './styles.scss';

const calcEndTime = (startTimeRaw, durationMinutes) => {
  const startTime = moment(startTimeRaw, 'HH:mm');
  const endTime = startTime.add(durationMinutes, 'm');
  return endTime.isValid() ? endTime.format('HH:mm') : '';
};

const getTableCols = ({
  defaultDuration,
  removeRule,
  addRule,
  formatMessage,
}) => [
  {
    label: <FormattedMessage {...messages.selectedDaysLabel} />,
    cell: cells => cells.title,
  },
  {
    label: <FormattedMessage {...messages.startTimeLabel} />,
    cell: cells =>
      cells.renderField ? (
        cells.renderField()
      ) : (
        <Field
          name={`${cells.fieldName}.startTime`}
          component={renderInputText}
          mask={timeMask}
          placeholder={formatMessage(dateTime.hhmmPlaceholder)}
          size="xs"
          alignValue="center"
          fluid={false}
          validate={timeValidate}
          onChange={cells.onChange}
        />
      ),
  },
  {
    label: <FormattedMessage {...messages.endTimeLabel} />,
    cell: cells => calcEndTime(cells.startTime, defaultDuration),
  },
  {
    label: '',
    cell: cells => {
      const indexes = {
        fieldIndex: cells.fieldIndex,
        ruleIndex: cells.ruleIndex,
        totalRules: cells.totalRules,
        linked: cells.linked,
      };
      const remove = () => removeRule(indexes);
      const add = () => addRule(indexes);
      return (
        <div styleName="time-rules-buttons">
          <Icon
            styleName="remove-button"
            name="trash-alt"
            source="fa"
            onClick={remove}
            button
          />
          <button styleName="add-button" type="button" onClick={add} />
        </div>
      );
    },
  },
];

function RegularTimeRules(props) {
  const {
    regularWeekDays,
    defaultDuration,
    addRule,
    removeRule,
    groupedWeekDays,
    disabled,
    intl: { formatMessage },
    dispatch,
  } = props;

  const tableColumns = getTableCols({
    defaultDuration,
    addRule,
    removeRule,
    formatMessage,
  });

  const groupedWeekDaysIds = Object.keys(groupedWeekDays).map(_.toNumber);

  const rows = _.map(regularWeekDays, (day, arrIndex) => {
    if (groupedWeekDaysIds.includes(day.weekDay)) return;
    const timeRules = day.timeRules;
    const dayTitle = day.title;
    return timeRules.map((rule, ruleIndex) => {
      const ruleFieldName = `regularWeekDays.${arrIndex}.timeRules[${
        ruleIndex
      }]`;
      const title = (
        <span>
          {dayTitle} (<FormattedMessage {...dateTime.week} /> {day.weekNumber})
        </span>
      );
      return {
        id: ruleFieldName,
        cells: {
          title: ruleIndex === 0 ? title : '',
          fieldName: ruleFieldName,
          startTime: rule.startTime,
          fieldIndex: arrIndex,
          ruleIndex,
          totalRules: timeRules.length,
        },
      };
    });
  }).filter(day => !_.isUndefined(day));

  const groupedRows = _.map(groupedWeekDaysIds, weekDay => {
    const group = groupedWeekDays[weekDay];
    const day = _.first(group);
    const timeRules = day.timeRules;
    const dayTitle = day.title;
    const title = (
      <span>
        <span>{dayTitle} </span> (<FormattedMessage {...words.all} />)
      </span>
    );
    const fieldIndexes = group.map(o => o.arrIndex);
    return timeRules.map((rule, ruleIndex) => {
      const ruleFieldName = `regularWeekDays.${day.arrIndex}.timeRules[${
        ruleIndex
      }]`;
      return {
        id: ruleFieldName,
        cells: {
          title: ruleIndex === 0 ? title : '',
          fieldName: ruleFieldName,
          startTime: rule.startTime,
          fieldIndex: fieldIndexes,
          onChange: (e, value) => {
            if (value) {
              fieldIndexes.forEach(index => {
                dispatch(
                  change(
                    FORM_NAME,
                    `regularWeekDays.${index}.timeRules[${
                      ruleIndex
                    }].startTime`,
                    value,
                  ),
                );
              });
            }
          },
          ruleIndex,
          totalRules: timeRules.length,
        },
      };
    });
  });

  const table = (
    <TableBuilder
      rowsProps={{
        between: 'xs',
        middle: 'xs',
      }}
      cellsProps={[
        { xs: 5 },
        { xs: 3, style: { maxWidth: 75 } },
        { xs: 2 },
        { xs: 2 },
      ]}
      columns={tableColumns}
      rows={[...rows, ...groupedRows]}
      disabled={disabled}
    />
  );

  return regularWeekDays && regularWeekDays.length ? table : null;
}

RegularTimeRules.propTypes = {
  intl: intlShape.isRequired,
  regularWeekDays: PropTypes.array.isRequired,
  defaultDuration: PropTypes.number.isRequired,
  addRule: PropTypes.func.isRequired,
  removeRule: PropTypes.func.isRequired,
  maxWeekNumber: PropTypes.number,
  groupedWeekDays: PropTypes.object,
};

RegularTimeRules.defaultProps = {
  maxWeekNumber: 1,
  groupedWeekDays: {},
};

const selector = formValueSelector(FORM_NAME);
const groupedWeekDaysSelector = createSelector(
  state => selector(state, 'regularWeekDays'),
  (state, props) => props.maxWeekNumber,
  (weekDays = [], maxWeekNumber = 1) => {
    const groupedByDay = _.groupBy(
      _.map(weekDays, (d, index) => ({ ...d, arrIndex: index })),
      'weekDay',
    );
    return _.pickBy(groupedByDay, days => days.length === maxWeekNumber);
  },
);

export default connect(
  (state, props) => ({
    regularWeekDays: selector(state, 'regularWeekDays'),
    regularWeekDaysGrouped: selector(state, 'regularWeekDaysGrouped'),
    defaultDuration: makeSelectAddEventDefaultDuration()(state),
    groupedWeekDays: groupedWeekDaysSelector(state, props),
  }),
  dispatch => ({
    dispatch,
    removeRule: ({ fieldIndex, ruleIndex, totalRules }) => {
      if (totalRules === 1) {
        if (_.isArray(fieldIndex)) {
          dispatch(
            arraySplice(
              FORM_NAME,
              'regularWeekDays',
              fieldIndex[0],
              fieldIndex.length,
            ),
          );
        } else {
          dispatch(arrayRemove(FORM_NAME, 'regularWeekDays', fieldIndex));
        }
      } else if (_.isArray(fieldIndex)) {
        fieldIndex.forEach(index => {
          dispatch(
            arrayRemove(
              FORM_NAME,
              `regularWeekDays.${index}.timeRules`,
              ruleIndex,
            ),
          );
        });
      } else {
        dispatch(
          arrayRemove(
            FORM_NAME,
            `regularWeekDays.${fieldIndex}.timeRules`,
            ruleIndex,
          ),
        );
      }
    },
    addRule: ({ fieldIndex, ruleIndex }) => {
      if (_.isArray(fieldIndex)) {
        fieldIndex.forEach(index => {
          const fieldName = `regularWeekDays.${index}.timeRules`;
          dispatch(
            arrayInsert(
              FORM_NAME,
              fieldName,
              ruleIndex + 1,
              Immutable.from({}),
            ),
          );
        });
      } else {
        const fieldName = `regularWeekDays.${fieldIndex}.timeRules`;
        dispatch(
          arrayInsert(FORM_NAME, fieldName, ruleIndex + 1, Immutable.from({})),
        );
      }
    },
  }),
)(injectIntl(RegularTimeRules));
