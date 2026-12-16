import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { Field, reduxForm } from 'redux-form';
import { connect } from 'react-redux';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import renderTextarea from 'components/Textarea/render';
import renderSelect from 'components/Select/render';
import FormError from 'components/FormError';
import {
  makeSelectLangs,
  makeSelectActiveLang,
} from 'containers/ContentEditLangs/selectors';
import { ActiveLangSwitch } from 'containers/ContentEditLangs';
import { PaymentMethodEnum } from 'core/evt-enums';
import { url } from 'utils/validator';
import { actionsMessages, phrases } from 'commonMessages';
import messages from './messages';

const paymentMethodSelectOptions = PaymentMethodEnum.enumValues.map(option => ({
  label: <FormattedMessage {...option.translate} />,
  value: option.name,
}));

const getPlaceholderMessage = paymentMethod => {
  let placeholder;
  switch (PaymentMethodEnum.of(paymentMethod)) {
    case PaymentMethodEnum.BANK_CARD:
      placeholder = messages.editFormInstructionsPlaceholderBankCard;
      break;
    case PaymentMethodEnum.BANK_TRANSFER:
      placeholder = messages.editFormInstructionsPlaceholderBankTransfer;
      break;
    case PaymentMethodEnum.ONLINE_BOOKING:
      placeholder = messages.editFormInstructionsPlaceholderOnlinePayment;
      break;
    case PaymentMethodEnum.CASH:
      placeholder = messages.editFormInstructionsPlaceholderCash;
      break;
    default:
      placeholder = messages.editFormInstructionsPlaceholder;
      break;
  }

  return placeholder;
};

class AddPaymentOptionForm extends React.Component {
  renderLangSwitcher = () => <ActiveLangSwitch />;

  renderDetails = paymentMethod => {
    const pmValue = _.get(paymentMethod, ['input', 'value']);
    const minRows = pmValue === PaymentMethodEnum.ONLINE_BOOKING.name ? 4 : 8;

    const { activeLang, langs } = this.props;
    const langSwitcher = this.renderLangSwitcher();
    const langsEmpty = langs.length === 0;
    const { formatMessage } = this.props.intl;
    const message = getPlaceholderMessage(paymentMethod.input.value);

    return (
      <FormControl
        labelIntlMessage={messages.editFormInstructionsLabel}
        labelFor="paymentOptionDetails"
      >
        <Field
          type="text"
          name={`details.${activeLang}`}
          id="paymentOptionDetails"
          placeholder={formatMessage(message)}
          component={renderTextarea}
          minRows={minRows}
          disabled={langsEmpty}
          icon={langSwitcher}
        />
      </FormControl>
    );
  };

  renderBookingLink = paymentMethod => {
    const pmValue = _.get(paymentMethod, ['input', 'value']);
    if (pmValue !== PaymentMethodEnum.ONLINE_BOOKING.name) {
      return null;
    }

    const { formatMessage } = this.props.intl;

    return (
      <FormControl
        labelIntlMessage={phrases.bookingLink}
        labelFor="paymentOptionBookingLink"
      >
        <Field
          type="text"
          name="url"
          id="paymentOptionBookingLink"
          placeholder={formatMessage(messages.editFormBookingLinkPlaceholder)}
          component={renderInputText}
          validate={url}
        />
      </FormControl>
    );
  };

  render() {
    const {
      handleSubmit,
      submitting,
      errorMessage,
      onRequestCancel,
      activeLang,
      langs,
    } = this.props;
    const langSwitcher = this.renderLangSwitcher();
    const langsEmpty = langs.length === 0;
    const { formatMessage } = this.props.intl;
    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FormControl labelIntlMessage={messages.editFormMethodLabel}>
          <Field
            type="select"
            name="paymentMethod"
            options={paymentMethodSelectOptions}
            component={renderSelect}
            highlight={false}
            simpleValue
          />
        </FormControl>

        <Field
          name="paymentMethod"
          activeLang={activeLang}
          component={this.renderBookingLink}
        />

        <Field
          name="paymentMethod"
          activeLang={activeLang}
          component={this.renderDetails}
        />

        <Row end="xs">
          <Col auto>
            <Button
              type="success"
              onClick={handleSubmit}
              disabled={submitting}
              submit
              size="medium"
            >
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          </Col>
          <Col auto>
            <Button type="info" onClick={onRequestCancel} size="medium">
              <FormattedMessage {...actionsMessages.cancelText} />
            </Button>
          </Col>
        </Row>
      </Form>
    );
  }
}

AddPaymentOptionForm.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onRequestCancel: PropTypes.func.isRequired,
  activeLang: PropTypes.string,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
  intl: intlShape.isRequired,
};

AddPaymentOptionForm.defaultProps = {
  activeLang: '',
  errorMessage: '',
  submitting: false,
};

const EnhancedForm = reduxForm({
  form: 'addContactForm',
  validate: values => {
    const errors = {};
    if (!values.paymentMethod) {
      errors.paymentMethod = 'Required';
    }
    return errors;
  },
})(AddPaymentOptionForm);

export default connect(
  state => ({
    activeLang: makeSelectActiveLang()(state),
    langs: makeSelectLangs()(state),
  }),
  null,
)(injectIntl(EnhancedForm));
