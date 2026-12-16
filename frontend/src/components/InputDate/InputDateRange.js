/**
 * InputDateRange
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, intlShape, injectIntl } from 'react-intl';
import moment from 'moment';

import { DateRangePicker } from 'components/DatePicker';
import Popover from 'components/Popover';
import Icon from 'components/Icon';
import InputText from 'components/InputText';
import { actionsMessages } from 'commonMessages';
import styles from './styles.scss';

function InputDateRangeOverlay(props) {
  const {
    onChange,
    from,
    to,
    onClear,
    withCheckboxes,
    hide,
    enableOutsideDays,
  } = props;
  return (
    <div styleName="datepicker-range-overlay">
      <DateRangePicker
        onChange={onChange}
        from={from}
        to={to}
        withCheckboxes={withCheckboxes}
        enableOutsideDays={enableOutsideDays}
      />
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

InputDateRangeOverlay.propTypes = {
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func,
  from: PropTypes.object,
  to: PropTypes.object,
  onSave: PropTypes.func,
  onClose: PropTypes.func,
  hide: PropTypes.func,
  withCheckboxes: PropTypes.bool,
  enableOutsideDays: PropTypes.bool,
};

function InputDateRange(props) {
  const {
    from,
    to,
    formatInputValue,
    name,
    onChange,
    onClose,
    onSave,
    onClear,
    withCheckboxes,
    enableOutsideDays,
    intl: { formatMessage },
    placeholderIntl,
    disabled,
  } = props;
  const placeholder = placeholderIntl ? formatMessage(placeholderIntl) : null;
  return (
    <Popover
      overlay={({ hide }) => {
        const overlayProps = {
          from,
          to,
          onChange,
          onClose,
          onSave,
          hide,
          onClear,
          withCheckboxes,
          enableOutsideDays,
        };
        return <InputDateRangeOverlay {...overlayProps} />;
      }}
      disabled={disabled}
    >
      <div styleName="input-container">
        <InputText
          type="text"
          value={formatInputValue({ from, to })}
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

InputDateRange.propTypes = {
  intl: intlShape.isRequired,
  onChange: PropTypes.func.isRequired,
  from: PropTypes.object,
  to: PropTypes.object,
  formatInputValue: PropTypes.func,
  name: PropTypes.string,
  onSave: PropTypes.func,
  onClose: PropTypes.func,
  onClear: PropTypes.func,
  withCheckboxes: PropTypes.bool,
  enableOutsideDays: PropTypes.bool,
  disabled: PropTypes.bool,
  placeholderIntl: PropTypes.object,
};

InputDateRange.defaultProps = {
  onChange: () => {},
  onClose: () => {},
  onSave: () => {},
  formatInputValue: ({ from, to }) => {
    const momentFrom = moment(from);
    const formatedFrom =
      from && momentFrom.isValid() ? momentFrom.format('DD/MM/YYYY') : '';

    const momentTo = moment(to);
    const formatedTo =
      to && momentTo.isValid() ? momentTo.format('DD/MM/YYYY') : '';

    const dash = formatedFrom || formatedTo ? ' — ' : '';

    return `${formatedFrom}${dash}${formatedTo}`;
  },
  placeholderIntl: actionsMessages.selectDates,
  onClear: null,
  withCheckboxes: false,
};

export default injectIntl(InputDateRange);
