import PropTypes from 'prop-types';
import React from 'react';
import { Field, reduxForm } from 'redux-form';
import { FormattedMessage } from 'react-intl';

import { validationMessages, actionsMessages } from 'commonMessages';
import Form from 'components/Form';
import Button from 'components/Button';
import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import InputTextField from 'components/InputText/render';
import FieldError from 'components/FieldError/render';
import { ActiveLangSwitch } from 'containers/ContentEditLangs';
import { renderDateRangePicker } from 'components/DatePicker';
import messages from 'containers/HolidayBreaksContainer/messages';

function AddHolidayBreakForm({
  handleSubmit,
  activeLang,
  onRequestCancel,
  submitting,
}) {
  const activeLangSwitch = <ActiveLangSwitch />;
  return (
    <Form onSubmit={handleSubmit}>
      <FormControl
        labelIntlMessage={messages.editFormNameLabel}
        labelFor="holidayBreakName"
      >
        <Field
          id="holidayBreakName"
          name={`title.${activeLang}`}
          component={InputTextField}
          icon={activeLangSwitch}
        />
      </FormControl>

      <FormControl>
        <Field
          name="dates"
          enableOutsideDays
          component={renderDateRangePicker}
        />
        <Field name="dates" component={FieldError} />
      </FormControl>

      <Row end="xs">
        <Col xs={3} style={{ maxWidth: 100 }}>
          <Button
            type="success"
            onClick={handleSubmit}
            disabled={submitting}
            submit
            wide
          >
            <FormattedMessage {...actionsMessages.saveText} />
          </Button>
        </Col>
        <Col xs={3} style={{ maxWidth: 100 }}>
          <Button type="info" onClick={onRequestCancel} wide>
            <FormattedMessage {...actionsMessages.cancelText} />
          </Button>
        </Col>
      </Row>
    </Form>
  );
}

AddHolidayBreakForm.propTypes = {
  handleSubmit: PropTypes.func, // eslint-disable-line
  submitting: PropTypes.bool,
  onRequestCancel: PropTypes.func.isRequired,

  activeLang: PropTypes.string,
};

AddHolidayBreakForm.defaultProps = {
  submitting: false,
  activeLang: null,
};

export default reduxForm({
  form: 'AddHolidayBreak',
  validate: ({ dates }) => {
    const errors = {};

    if (!dates || !dates.from || !dates.to) {
      errors.dates = (
        <FormattedMessage {...validationMessages.holidayBreakMissingPeriod} />
      );
    }

    return errors;
  },
})(AddHolidayBreakForm);
