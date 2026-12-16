import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import {
  Field,
  formValueSelector,
  change,
  arrayInsert,
  arrayRemove,
  unregisterField,
} from 'redux-form';
import moment from 'moment';
import Immutable from 'seamless-immutable';
import _ from 'lodash';

import TableBuilder from 'components/TableBuilder';
import renderInputText from 'components/InputText/render';
import InputText from 'components/InputText';
import timeMask from 'components/InputText/timeMask';
import Button from 'components/Button';
import Icon from 'components/Icon';
import { actionsMessages, dateTime, words } from 'commonMessages';
import shallowEqualArrays from 'utils/shallowEqualArrays';
import { changeDefaultStartTime } from '../actions';
import {
  makeSelectAddEventDefaultDuration,
  makeSelectAddEventDefaultStartTime,
} from '../selectors';
import { FORM_NAME } from '../constants';
import { timeValidate } from '../validation';
import messages from '../messages';

import './styles.scss';

const calcEndTime = (startTimeRaw, durationMinutes) => {
  const startTime = moment(startTimeRaw, 'HH:mm');
  const endTime = startTime.add(durationMinutes, 'm');
  return endTime.isValid() ? endTime.format('HH:mm') : '';
};

const getTableCols = ({
  defaultStartTime,
  defaultDuration,
  removeRule,
  addRule,
  disabled,
  formatMessage,
  sessions,
}) => [
  {
    label: '',
    cell: cells => (cells.isDefault ? cells.title : cells.label),
  },
  {
    label: <FormattedMessage {...messages.startTimeLabel} />,
    cell: cells =>
      cells.isDefault ? (
        cells.startTime
      ) : (
        <Field
          key={`${cells.fieldName}.startTime`}
          name={`${cells.fieldName}.startTime`}
          component={renderInputText}
          mask={timeMask}
          placeholder={formatMessage(dateTime.hhmmPlaceholder)}
          size="xs"
          alignValue="center"
          fluid={false}
          validate={timeValidate}
          disabled={disabled}
        />
      ),
  },
  {
    label: <FormattedMessage {...messages.endTimeLabel} />,
    cell: cells => {
      const startTime = cells.isDefault ? defaultStartTime : cells.startTime;
      return calcEndTime(startTime, defaultDuration);
    },
  },
  {
    label: '',
    cell: cells => {
      let result = cells.controls;
      if (!cells.isDefault) {
        const remove = () => {
          if (disabled) return;
          removeRule({
            date: cells.date,
            dates: cells.dates,
            ruleIndex: cells.ruleIndex,
            totalRules: cells.totalRules,
            sessions,
          });
        };
        const add = () =>
          addRule({
            date: cells.date,
            rules: cells.rules,
            ruleIndex: cells.ruleIndex,
          });
        result = (
          <div styleName="time-rules-buttons">
            <Icon
              styleName="remove-button"
              name="trash-alt"
              source="fa"
              onClick={remove}
              disabled={disabled}
              button
            />
            <button
              styleName="add-button"
              type="button"
              onClick={add}
              disabled={disabled}
            />
          </div>
        );
      }
      return result;
    },
  },
];

const getDefaultRow = ({
  defaultStartTime,
  onChangeDefaultStartTime,
  onApply,
  disabled,
  formatMessage,
}) => ({
  id: 'default',
  cells: {
    isDefault: true,
    title: (
      <b>
        <FormattedMessage {...words.default} />
      </b>
    ),
    startTime: (
      <InputText
        name="defaultStartTime"
        value={defaultStartTime}
        mask={timeMask}
        placeholder={formatMessage(dateTime.hhmmPlaceholder)}
        size="xs"
        alignValue="center"
        fluid={false}
        onChange={onChangeDefaultStartTime}
        disabled={disabled}
      />
    ),
    controls: (
      <Button type="success" onClick={onApply} disabled={disabled} wide>
        <FormattedMessage {...actionsMessages.applyText} />
      </Button>
    ),
  },
});

const equalSessionsRules = (rulesA, rulesB) => {
  if (rulesA === rulesB) {
    return true;
  }

  const len = rulesA.length;

  if (rulesB.length !== len) {
    return false;
  }

  /* eslint-disable no-plusplus */
  for (let i = 0; i < len; i++) {
    if (_.get(rulesA[i], 'startTime') !== _.get(rulesB[i], 'startTime')) {
      return false;
    }
  }
  /* eslint-enable no-plusplus */

  return true;
};

const shallowEqualSessions = (sessionsA, sessionsB) => {
  if (_.size(sessionsA) !== _.size(sessionsB)) return false;

  return !_.some(sessionsA, (sessionFromA, key) => {
    if (!_.has(sessionsB, key)) return true;

    return !equalSessionsRules(sessionFromA.rules, sessionsB[key].rules);
  });
};

class SpecificDatesTimeRules extends React.Component {
  constructor(props) {
    super(props);

    this.sessionsChanged = false;
  }

  shouldComponentUpdate(nextProps) {
    const {
      disabled,
      defaultStartTime,
      defaultDuration,
      specificDates,
      sessions,
    } = this.props;

    if (this.sessionsChanged) {
      this.sessionsChanged = false;
      return true;
    }

    return _.some([
      disabled !== nextProps.disabled,
      defaultStartTime !== nextProps.defaultStartTime,
      defaultDuration !== nextProps.defaultDuration,
      !shallowEqualArrays(specificDates, nextProps.specificDates),
      !shallowEqualSessions(sessions, nextProps.sessions),
    ]);
  }

  handleApplyClick = () => {
    const {
      specificDates,
      sessions,
      defaultStartTime,
      changeSessions,
      disabled,
    } = this.props;

    if (disabled) return;

    const newValue = sessions;
    specificDates.forEach(date => {
      const session = sessions[date];
      const newRules = session.rules.map(rule => ({
        ...rule,
        startTime: defaultStartTime,
      }));
      newValue[date] = { date, rules: newRules };
    });
    changeSessions(newValue);
    this.sessionsChanged = true;
  };

  render() {
    const {
      specificDates,
      sessions,
      defaultStartTime,
      defaultDuration,
      addRule,
      removeRule,
      onChangeDefaultStartTime,
      disabled,
      intl: { formatMessage },
    } = this.props;

    if (_.isEmpty(specificDates)) return null;

    const tableColumns = getTableCols({
      defaultStartTime,
      defaultDuration,
      addRule,
      removeRule,
      disabled,
      formatMessage,
      sessions,
    });

    const defaultRow = getDefaultRow({
      defaultStartTime,
      onChangeDefaultStartTime,
      onApply: this.handleApplyClick,
      disabled,
      formatMessage,
    });

    const rows = specificDates.map(date => {
      const session = sessions[date];
      return _.map(session.rules, (rule, ruleIndex) => {
        const ruleFieldName = `sessions.${date}.rules[${ruleIndex}]`;
        return {
          id: ruleFieldName,
          cells: {
            isDefault: false,
            date,
            ruleIndex,
            label: ruleIndex === 0 ? moment(date).format('DD/MM/YYYY') : '',
            startTime: _.get(rule, 'startTime', null),
            fieldName: ruleFieldName,
            rules: session.rules,
            dates: specificDates,
            totalRules: session.rules.length,
            disabled,
          },
        };
      });
    });

    return (
      <TableBuilder
        rowsProps={{
          between: 'xs',
          middle: 'xs',
        }}
        cellsProps={[{ xs: 3 }, { xs: 2 }, { xs: 2 }, { xs: 3 }]}
        columns={tableColumns}
        rows={[defaultRow, ...rows]}
        disabled={disabled}
      />
    );
  }
}

SpecificDatesTimeRules.propTypes = {
  intl: intlShape.isRequired,
  specificDates: PropTypes.array.isRequired,
  sessions: PropTypes.object.isRequired,
  defaultStartTime: PropTypes.string.isRequired,
  defaultDuration: PropTypes.number.isRequired,
  addRule: PropTypes.func.isRequired,
  removeRule: PropTypes.func.isRequired,
  changeSessions: PropTypes.func.isRequired,
  onChangeDefaultStartTime: PropTypes.func.isRequired,
};

SpecificDatesTimeRules.defaultProps = {};

const selector = formValueSelector(FORM_NAME);

const sessionsSelector = createSelector(
  state => selector(state, 'specificDates'),
  state => selector(state, 'sessions'),
  (dates = [], sessions = []) => {
    const sessionsArr = _.map(dates, date => {
      const rules = _.get(
        sessions,
        `${date}.rules`,
        Immutable.from([{ startTime: '' }]),
      ).map(rule => {
        if (!rule) return { startTime: '' };
        return rule;
      });
      return {
        date,
        rules,
      };
    });

    return _.keyBy(sessionsArr, 'date');
  },
);

export default connect(
  state => ({
    specificDates: _.orderBy(selector(state, 'specificDates')),
    sessions: sessionsSelector(state),
    defaultDuration: makeSelectAddEventDefaultDuration()(state),
    defaultStartTime: makeSelectAddEventDefaultStartTime()(state),
  }),
  dispatch => ({
    dispatch,
    changeSessions: newValue => {
      dispatch(change(FORM_NAME, 'sessions', newValue));
    },
    onChangeDefaultStartTime: e => {
      dispatch(changeDefaultStartTime(e.target.value));
    },
    removeRule: ({ date, dates, ruleIndex, totalRules, sessions }) => {
      const startTimeField = `sessions.${date}.rules[${ruleIndex}].startTime`;
      dispatch(change(FORM_NAME, startTimeField, ''));
      dispatch(unregisterField(FORM_NAME, startTimeField));

      if (totalRules === 1) {
        dispatch(
          change(FORM_NAME, 'specificDates', dates.filter(d => d !== date)),
        );
        dispatch(unregisterField(FORM_NAME, `sessions.${date}.rules`));
        dispatch(change(FORM_NAME, 'sessions', _.omit(sessions, date)));
      } else {
        dispatch(arrayRemove(FORM_NAME, `sessions.${date}.rules`, ruleIndex));
      }
    },
    addRule: ({ date, ruleIndex }) => {
      const newRule = Immutable.from({ startTime: '' });
      dispatch(
        arrayInsert(
          FORM_NAME,
          `sessions.${date}.rules`,
          ruleIndex + 1,
          newRule,
        ),
      );
    },
  }),
)(injectIntl(SpecificDatesTimeRules));
