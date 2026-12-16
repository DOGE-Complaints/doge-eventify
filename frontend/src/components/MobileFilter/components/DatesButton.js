/**
 * MobileFilterDatesButton
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { Fields } from 'redux-form';
import { withProps } from 'recompose';
import cx from 'classnames';
import _ from 'lodash';
import moment from 'moment';

import { phrases } from 'commonMessages';
import '../styles.scss';

const datesRangeSeparator = ' — ';
const datesListSeparator = ', ';

function formatDate(date) {
  const parsedStartDate = moment(date, 'YYYY-MM-DD');

  return parsedStartDate.isValid() ? parsedStartDate.format('DD/MM/YYYY') : '';
}

function formatDateRange({ dateFrom, dateTo } = {}) {
  let returnValue = '';

  const dateRange = [formatDate(dateFrom), formatDate(dateTo)].join(
    datesRangeSeparator,
  );
  const dateRangeNotEmpty = dateRange.length > datesRangeSeparator.length;

  if (dateRangeNotEmpty) {
    returnValue += dateRange;
  }

  return returnValue;
}

function formatDates(dates = []) {
  let returnValue = '';

  const datesList = _.map(dates, formatDate)
    .filter(_.size)
    .join(datesListSeparator);

  if (datesList.length > 0) {
    returnValue = datesList;
  }

  return returnValue;
}

function Placeholder() {
  return <FormattedMessage {...phrases.periodOrSpecificDates} />;
}

const propTypes = {
  onClick: PropTypes.func.isRequired,
  dateFrom: PropTypes.object.isRequired,
  dateTo: PropTypes.object.isRequired,
  specificDates: PropTypes.object.isRequired,
  showSpecificDates: PropTypes.object.isRequired,
};
const defaultProps = {};

function MobileFilterDatesButton(props) {
  const { dateFrom, dateTo, specificDates, showSpecificDates, onClick } = props;
  const dateFromValue = dateFrom.input.value;
  const dateToValue = dateTo.input.value;
  const dates = specificDates.input.value || [];
  const showSpecificDatesValue = Boolean(showSpecificDates.input.value);
  let isEmpty = false;
  let formattedStr = '';

  if (showSpecificDatesValue) {
    isEmpty = _.isEmpty(dates);
    formattedStr = formatDates(dates);
  } else {
    isEmpty = _.every([dateFromValue, dateToValue], o => {
      return (_.isString(o) && _.isEmpty(o)) || _.isNil(o);
    });
    formattedStr = formatDateRange({
      dateFrom: dateFromValue,
      dateTo: dateToValue,
    });
  }

  const styleName = cx('dates-button', {
    'dates-button--empty': isEmpty,
  });

  return (
    <button type="button" onClick={onClick} styleName={styleName}>
      {isEmpty ? <Placeholder /> : <span>{formattedStr}</span>}
    </button>
  );
}

MobileFilterDatesButton.propTypes = propTypes;
MobileFilterDatesButton.defaultProps = defaultProps;

export default withProps({
  names: ['dateFrom', 'dateTo', 'specificDates', 'showSpecificDates'],
  component: MobileFilterDatesButton,
})(Fields);
