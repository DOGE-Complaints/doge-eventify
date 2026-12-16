import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { connect } from 'react-redux';
import {
  Field,
  formValueSelector,
  change,
  arrayRemove,
  arrayInsert,
} from 'redux-form';
import Immutable from 'seamless-immutable';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import TableBuilder from 'components/TableBuilder';
import renderInputText from 'components/InputText/render';
import timeMask from 'components/InputText/timeMask';
import Button from 'components/Button';
import Icon from 'components/Icon';
import { actionsMessages, dateTime, words } from 'commonMessages';
import messages from '../messages';

import { changeDefaultStartTime, changeDefaultEndTime } from '../actions';
import {
  makeSelectAddEventDefaultEndTime,
  makeSelectAddEventDefaultStartTime,
} from '../selectors';
import { FORM_NAME } from '../constants';
import { startTimeValidate, endTimeValidate } from '../validation';
import './styles.scss';

const getTableCols = ({ addRule, removeRule, formatMessage }) => [
  {
    label: '',
    cell: cells => cells.title,
  },
  {
    label: <FormattedMessage {...messages.openingHoursLabel} />,
    cell: cells => {
      if (cells.isDefault) return cells.inputs;
      return (
        <Row>
          <Col xs={6}>
            <Field
              name={`${cells.fieldName}.startTime`}
              component={renderInputText}
              mask={timeMask}
              placeholder={formatMessage(dateTime.hhmmPlaceholder)}
              size="xs"
              alignValue="center"
              fluid={false}
              validate={startTimeValidate}
            />
          </Col>
          <Col xs={6}>
            <Field
              name={`${cells.fieldName}.endTime`}
              component={renderInputText}
              mask={timeMask}
              placeholder={formatMessage(dateTime.hhmmPlaceholder)}
              size="xs"
              alignValue="center"
              fluid={false}
              validate={endTimeValidate}
            />
          </Col>
        </Row>
      );
    },
  },
  {
    label: '',
    cell: cells => {
      if (cells.isDefault) return cells.controls;
      const indexes = {
        weekDayIndex: cells.weekDayIndex,
        ruleIndex: cells.ruleIndex,
        totalRules: cells.totalRules,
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

const getDefaultRow = ({
  onChangeDefaultStartTime,
  onChangeDefaultEndTime,
  onApply,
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
    inputs: (
      <Row>
        <Col xs={6}>
          <Field
            name="exhibitionDefaultTime.startTime"
            component={renderInputText}
            mask={timeMask}
            placeholder={formatMessage(dateTime.hhmmPlaceholder)}
            size="xs"
            alignValue="center"
            fluid={false}
            onChange={onChangeDefaultStartTime}
          />
        </Col>
        <Col xs={6}>
          <Field
            name="exhibitionDefaultTime.endTime"
            component={renderInputText}
            mask={timeMask}
            placeholder={formatMessage(dateTime.hhmmPlaceholder)}
            size="xs"
            alignValue="center"
            fluid={false}
            onChange={onChangeDefaultEndTime}
          />
        </Col>
      </Row>
    ),
    controls: (
      <Button type="success" onClick={onApply} wide>
        <FormattedMessage {...actionsMessages.applyText} />
      </Button>
    ),
  },
});

function ExhibitionTimeRules(props) {
  const {
    exhibitionWeekDays,
    defaultStartTime,
    defaultEndTime,
    changeExhibitionTimeRules,
    onChangeDefaultStartTime,
    onChangeDefaultEndTime,
    addRule,
    removeRule,
    intl: { formatMessage },
    disabled,
  } = props;

  const tableColumns = getTableCols({ addRule, removeRule, formatMessage });
  const onApply = () => {
    if (
      _.size(defaultStartTime) !== 5 ||
      _.size(defaultEndTime) !== 5 ||
      defaultStartTime > defaultEndTime
    )
      return;

    const newDates = _.map(exhibitionWeekDays, date => {
      const newTimeRules = _.map(date.timeRules, rule => ({
        ...rule,
        startTime: defaultStartTime,
        endTime: defaultEndTime,
      }));
      return { ...date, timeRules: newTimeRules };
    });
    changeExhibitionTimeRules(newDates);
  };
  const defaultRow = getDefaultRow({
    defaultStartTime,
    defaultEndTime,
    onChangeDefaultStartTime,
    onChangeDefaultEndTime,
    onApply,
    formatMessage,
  });

  const rows = _.map(exhibitionWeekDays, (weekDay, weekDayIndex) => {
    const timeRules = weekDay.timeRules;
    return _.map(timeRules, (rule, ruleIndex) => {
      const ruleFieldName = `exhibitionWeekDays.${weekDayIndex}.timeRules[${
        ruleIndex
      }]`;
      return {
        id: ruleFieldName,
        cells: {
          title: ruleIndex === 0 ? weekDay.title : '',
          fieldName: ruleFieldName,
          startTime: rule.startTime,
          weekDayIndex,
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
      cellsProps={[{ xs: 3 }, { xs: 5 }, { xs: 3 }]}
      columns={tableColumns}
      rows={[defaultRow, ...rows]}
      disabled={disabled}
    />
  );

  return exhibitionWeekDays && exhibitionWeekDays.length ? table : null;
}

ExhibitionTimeRules.propTypes = {
  intl: intlShape.isRequired,
  exhibitionWeekDays: PropTypes.array.isRequired,
  defaultStartTime: PropTypes.string.isRequired,
  defaultEndTime: PropTypes.string.isRequired,
  changeExhibitionTimeRules: PropTypes.func.isRequired,
  onChangeDefaultStartTime: PropTypes.func.isRequired,
  onChangeDefaultEndTime: PropTypes.func.isRequired,
  removeRule: PropTypes.func.isRequired,
};

ExhibitionTimeRules.defaultProps = {};

const selector = formValueSelector(FORM_NAME);

export default connect(
  state => ({
    exhibitionWeekDays: selector(state, 'exhibitionWeekDays'),
    defaultStartTime: makeSelectAddEventDefaultStartTime()(state),
    defaultEndTime: makeSelectAddEventDefaultEndTime()(state),
  }),
  dispatch => ({
    dispatch,
    changeExhibitionTimeRules: newValue => {
      dispatch(change(FORM_NAME, 'exhibitionWeekDays', newValue));
    },
    onChangeDefaultStartTime: e => {
      dispatch(changeDefaultStartTime(e.target.value));
    },
    onChangeDefaultEndTime: e => {
      dispatch(changeDefaultEndTime(e.target.value));
    },
    removeRule: ({ weekDayIndex, ruleIndex, totalRules }) => {
      if (totalRules === 1) {
        dispatch(arrayRemove(FORM_NAME, 'exhibitionWeekDays', weekDayIndex));
      } else {
        dispatch(
          arrayRemove(
            FORM_NAME,
            `exhibitionWeekDays.${weekDayIndex}.timeRules`,
            ruleIndex,
          ),
        );
      }
    },
    addRule: ({ weekDayIndex, ruleIndex }) => {
      const fieldName = `exhibitionWeekDays.${weekDayIndex}.timeRules`;
      dispatch(
        arrayInsert(FORM_NAME, fieldName, ruleIndex + 1, Immutable.from({})),
      );
    },
  }),
)(injectIntl(ExhibitionTimeRules));
