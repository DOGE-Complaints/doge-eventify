/**
 *
 * OrganiserPaymentOptionForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { Field, reduxForm } from 'redux-form';
import shortId from 'shortid';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Form from 'components/Form';
import FormError from 'components/FormError';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import renderTextarea from 'components/Textarea/render';
import renderSelect from 'components/Select/render';
import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import { PaymentMethodEnum } from 'core/evt-enums';
import { makeSelectAllPaymentOptions } from 'services/api/selectors';
import { paymentOptionActions } from 'services/api/actions';
import { actionsMessages, phrases } from 'commonMessages';
import { required, url } from 'utils/validator';
import messages from 'containers/PaymentOptionSelect/messages';

const paymentMethodSelectOptions = PaymentMethodEnum.enumValues.map(option => ({
  label: <FormattedMessage {...option.translate} />,
  value: option.name,
}));

const propTypes = {
  intl: intlShape.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onChangeActiveLang: PropTypes.func.isRequired,

  entityId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onCancel: PropTypes.func,
  onDeleteSuccess: PropTypes.func,
  languages: PropTypes.arrayOf(PropTypes.string),
  activeLang: PropTypes.string,
  showSaveButton: PropTypes.bool,
  showDeleteButton: PropTypes.bool,
  showCancelButton: PropTypes.bool,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

const defaultProps = {
  entityId: null,
  onCancel: null,
  languages: [],
  activeLang: null,
  showSaveButton: true,
  showDeleteButton: true,
  showCancelButton: true,
  errorMessage: null,
  submitting: false,
  onDeleteSuccess: _.noop,
};

export class OrganiserPaymentOptionForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.formId = shortId.generate();
    this.titleFieldId = `${this.formId}-titleField`;
    this.detailsFieldId = `${this.formId}-detailsField`;
  }

  handleClickDelete = () => {
    const { onDelete, onDeleteSuccess, entityId } = this.props;
    return onDelete(entityId).then(() => {
      onDeleteSuccess();
    });
  };

  renderLanguageSwitcher = () => {
    const { languages, activeLang, onChangeActiveLang } = this.props;
    return (
      <SwitchLanguageBadge
        availableLangs={languages}
        activeLang={activeLang}
        onChange={onChangeActiveLang}
      />
    );
  };

  renderDetails = paymentMethod => {
    const pmValue = _.get(paymentMethod, ['input', 'value']);
    const minRows = pmValue === PaymentMethodEnum.ONLINE_BOOKING.name ? 4 : 8;

    const { activeLang, languages, intl: { formatMessage } } = this.props;
    const langsEmpty = languages.length === 0;

    return (
      <FormControl
        labelIntlMessage={phrases.paymentInstructions}
        labelFor={this.detailsFieldId}
      >
        <Field
          id={this.detailsFieldId}
          name={`details.${activeLang}`}
          placeholder={formatMessage(messages.editFormInstructionsPlaceholder)}
          disabled={langsEmpty}
          component={renderTextarea}
          minRows={minRows}
          icon={this.renderLanguageSwitcher}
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
      entityId,
      activeLang,
      languages,
      onCancel,
      showSaveButton,
      showDeleteButton,
      showCancelButton,
      intl: { formatMessage },
    } = this.props;
    const showButtons = showSaveButton || showDeleteButton || showCancelButton;
    const langsEmpty = languages.length === 0;

    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <FormControl labelIntlMessage={phrases.paymentMethod}>
          <Field
            type="select"
            name="paymentMethod"
            options={paymentMethodSelectOptions}
            component={renderSelect}
            highlight={false}
            simpleValue
            validate={required}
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

        {showButtons && (
          <Row end="xs" style={{ marginTop: 16 }}>
            {showDeleteButton &&
              entityId && (
                <Col style={{ marginRight: 'auto' }} auto>
                  <Button
                    type="info"
                    onClick={this.handleClickDelete}
                    disabled={submitting}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.deleteText} />
                  </Button>
                </Col>
              )}

            {showSaveButton && (
              <Col auto>
                <Button
                  type="success"
                  onClick={handleSubmit}
                  disabled={submitting}
                  size="medium"
                >
                  <FormattedMessage {...actionsMessages.saveText} />
                </Button>
              </Col>
            )}

            {showCancelButton &&
              onCancel && (
                <Col auto>
                  <Button
                    type="info"
                    onClick={onCancel}
                    disabled={submitting}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.cancelText} />
                  </Button>
                </Col>
              )}
          </Row>
        )}
      </Form>
    );
  }
}

OrganiserPaymentOptionForm.propTypes = propTypes;
OrganiserPaymentOptionForm.defaultProps = defaultProps;

const EnhancedForm = reduxForm({
  form: 'paymentOption',
  validate: values => {
    const errors = {};
    if (!values.paymentMethod) {
      errors.paymentMethod = 'Required';
    }
    return errors;
  },
})(injectIntl(OrganiserPaymentOptionForm));

const entitiesSelector = makeSelectAllPaymentOptions();

function mapStateToProps(state, props) {
  const { entityId } = props;
  let initialValues = props.initialValues;
  if (entityId && !props.initialValues) {
    initialValues = _.get(entitiesSelector(state), entityId);
  }
  return {
    initialValues,
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onSubmit(values, d, props) {
      const { entityId } = props;
      if (entityId) {
        return dispatch(paymentOptionActions.update(entityId, values));
      }
      return dispatch(paymentOptionActions.create(values));
    },
    onDelete(entityId) {
      return dispatch(paymentOptionActions.delete(entityId));
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(EnhancedForm);
