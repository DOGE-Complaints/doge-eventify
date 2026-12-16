/**
 * InputDate
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, intlShape, injectIntl } from 'react-intl';
import Immutable from 'seamless-immutable';
import moment from 'moment';

import { DatePicker } from 'components/DatePicker';
import Popover from 'components/Popover';
import Icon from 'components/Icon';
import InputText from 'components/InputText';
import { actionsMessages, dateTime } from 'commonMessages';
import styles from './styles.scss';

function InputDateOverlay(props) {
  const { onChange, daysList, onClear, hide, ...restProps } = props;
  return (
    <div styleName="datepicker-overlay">
      <DatePicker onChange={onChange} daysList={daysList} {...restProps} />
      <div styleName="datepicker-overlay-footer">
        <button
          type="button"
          styleName="datepicker-overlay-footer-button"
          onClick={onClear}
        >
          <FormattedMessage {...actionsMessages.clearText} />
        </button>

        <button
          type="button"
          styleName="datepicker-overlay-footer-button"
          onClick={hide}
        >
          <FormattedMessage {...actionsMessages.closeText} />
        </button>
      </div>
    </div>
  );
}

InputDateOverlay.propTypes = {
  onChange: PropTypes.func.isRequired,
  daysList: PropTypes.array,
  onClear: PropTypes.func,
  hide: PropTypes.func,
};

const formatInputValueWithIntl = (formatMessage, dates) => {
  const daysCount = dates.length;
  let value = '';
  if (daysCount === 1) {
    value = moment(dates[0]).format('DD/MM/YYYY');
  } else {
    value =
      daysCount > 1
        ? `${daysCount} ${formatMessage(dateTime.day).toLowerCase()}`
        : '';
  }
  return value;
};

function InputDate(props) {
  const {
    daysList,
    name,
    onClose,
    onSave,
    onChange,
    onClear,
    intl: { formatMessage },
    placeholderIntl,
    disabled,
    onBlur, // eslint-disable-line no-unused-vars
    onFocus, // eslint-disable-line no-unused-vars
    ...restProps
  } = props;
  const placeholder = placeholderIntl ? formatMessage(placeholderIntl) : null;
  return (
    <Popover
      overlay={({ hide }) => {
        const overlayProps = {
          daysList,
          onChange,
          onClose,
          onSave,
          onClear,
          hide,
          ...restProps,
        };
        return <InputDateOverlay {...overlayProps} />;
      }}
      disabled={disabled}
    >
      <div styleName="input-container">
        <InputText
          type="text"
          value={formatInputValueWithIntl(formatMessage, daysList)}
          placeholder={placeholder}
          name={name}
          onChange={() => {}}
          readOnly
        />
        <Icon name="cal" containerClassName={styles['input-icon']} />
      </div>
    </Popover>
  );
}

InputDate.propTypes = {
  intl: intlShape.isRequired,
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func,
  daysList: PropTypes.array,
  formatInputValue: PropTypes.func,
  name: PropTypes.string,
  onSave: PropTypes.func,
  onClose: PropTypes.func,
  placeholderIntl: PropTypes.object,
};

InputDate.defaultProps = {
  onChange: () => {},
  onClose: () => {},
  onSave: () => {},
  onClear: null,
  daysList: Immutable.from([]),
  formatInputValue: dates => {
    const daysCount = dates.length;
    let value = '';
    if (daysCount === 1) {
      value = moment(dates[0]).format('DD/MM/YYYY');
    } else {
      value = daysCount > 1 ? `${daysCount} days` : '';
    }
    return value;
  },
  placeholderIntl: actionsMessages.selectDates,
};

export default injectIntl(InputDate);
