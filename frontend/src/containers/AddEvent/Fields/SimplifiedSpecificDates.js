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

import Icon from 'components/Icon';
import TableBuilder from 'components/TableBuilder';
import renderInputText from 'components/InputText/render';
import timeMask from 'components/InputText/timeMask';
import { dateTime } from 'commonMessages';
import shallowEqualArrays from 'utils/shallowEqualArrays';
import { makeSelectAddEventDefaultDuration } from '../selectors';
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
  defaultDuration,
  removeRule,
  addRule,
  disabled,
  formatMessage,
  sessions,
}) => [
  {
    label: '',
    cell: cells => cells.label,
  },
  {
    label: <FormattedMessage {...messages.startTimeLabel} />,
    cell: cells => (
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
    cell: cells => calcEndTime(cells.startTime, defaultDuration),
  },
  {
    label: '',
    cell: cells => {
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

      return (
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
    },
  },
];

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

class SimplifiedSpecificDates extends React.Component {
  constructor(props) {
    super(props);

    this.sessionsChanged = false;
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const {
      allSessions,
      specificDatesInRegular,
      isSpecificDatesShown,
    } = nextProps;
    const { resetSessions } = this.props;

    if (
      isSpecificDatesShown &&
      !_.isEmpty(allSessions) &&
      _.isEmpty(specificDatesInRegular)
    ) {
      resetSessions();
    }
  }

  shouldComponentUpdate(nextProps) {
    const {
      disabled,
      defaultDuration,
      specificDatesInRegular,
      sessions,
    } = this.props;

    if (this.sessionsChanged) {
      this.sessionsChanged = false;
      return true;
    }

    return _.some([
      disabled !== nextProps.disabled,
      defaultDuration !== nextProps.defaultDuration,
      !shallowEqualArrays(
        specificDatesInRegular,
        nextProps.specificDatesInRegular,
      ),
      !shallowEqualSessions(sessions, nextProps.sessions),
    ]);
  }

  render() {
    const {
      specificDatesInRegular,
      sessions,
      defaultDuration,
      addRule,
      removeRule,
      disabled,
      intl: { formatMessage },
    } = this.props;

    if (_.isEmpty(specificDatesInRegular)) return null;

    const tableColumns = getTableCols({
      defaultDuration,
      addRule,
      removeRule,
      disabled,
      formatMessage,
      sessions,
    });

    const rows = specificDatesInRegular.map(date => {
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
            dates: specificDatesInRegular,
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
          style: { justifyContent: 'flex-start' },
        }}
        cellsProps={[{ xs: 3 }, { xs: 3 }, { xs: 3 }, { xs: 2 }]}
        columns={tableColumns}
        rows={[...rows]}
        disabled={disabled}
      />
    );
  }
}

SimplifiedSpecificDates.propTypes = {
  intl: intlShape.isRequired,
  specificDatesInRegular: PropTypes.array.isRequired,
  sessions: PropTypes.object.isRequired,
  defaultDuration: PropTypes.number.isRequired,
  isSpecificDatesShown: PropTypes.bool.isRequired,
  addRule: PropTypes.func.isRequired,
  removeRule: PropTypes.func.isRequired,
  resetSessions: PropTypes.func.isRequired,

  allSessions: PropTypes.object,
  disabled: PropTypes.bool,
};

SimplifiedSpecificDates.defaultProps = {
  allSessions: {},
  disabled: false,
};

const selector = formValueSelector(FORM_NAME);

const sessionsSelector = createSelector(
  state => selector(state, 'specificDatesInRegular'),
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
    specificDatesInRegular: _.orderBy(
      selector(state, 'specificDatesInRegular'),
    ),
    sessions: sessionsSelector(state),
    defaultDuration: makeSelectAddEventDefaultDuration()(state),
    isSpecificDatesShown: selector(state, 'showSpecificDatesInRegular'),
    allSessions: selector(state, 'sessions'),
  }),
  dispatch => ({
    removeRule: ({ date, dates, ruleIndex, totalRules, sessions }) => {
      const startTimeField = `sessions.${date}.rules[${ruleIndex}].startTime`;
      dispatch(change(FORM_NAME, startTimeField, ''));
      dispatch(unregisterField(FORM_NAME, startTimeField));

      if (totalRules === 1) {
        dispatch(
          change(
            FORM_NAME,
            'specificDatesInRegular',
            dates.filter(d => d !== date),
          ),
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
    resetSessions: () => dispatch(change(FORM_NAME, 'sessions', {})),
  }),
)(injectIntl(SimplifiedSpecificDates));
