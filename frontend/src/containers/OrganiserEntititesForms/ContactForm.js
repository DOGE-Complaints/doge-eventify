/**
 *
 * OrganiserContactForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage, intlShape, injectIntl } from 'react-intl';
import { Field, FieldArray, reduxForm } from 'redux-form';
import shortId from 'shortid';
import _ from 'lodash';

import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Form from 'components/Form';
import FormError from 'components/FormError';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import { makeSelectAllContacts } from 'services/api/selectors';
import { contactActions } from 'services/api/actions';
import messages from 'containers/ContactsSelect/messages';
import Icon from 'components/Icon';
import FieldError from 'components/FieldError';
import { LanguagesSelectField } from 'components/LanguagesSelect';
import { actions as modalActions } from 'containers/ModalProvider';
import ContactsPrivacyDialog from 'components/ContactsPrivacyDialog';
import isEmail from 'validator/lib/isEmail';
import { actionsMessages } from 'commonMessages';
import privacyIcon from './privacy.svg';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,

  entityId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onCancel: PropTypes.func,
  onDeleteSuccess: PropTypes.func,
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

export class OrganiserContactForm extends React.PureComponent {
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

  renderAddButton = ({ input, arrayPush, meta, untouch, type }) => {
    const onClick = e => {
      e.preventDefault();
      const { value } = input;
      const valid = type === 'email' ? value && isEmail(value) : value;
      if (valid) {
        arrayPush(input.value);
        input.onChange('');
        untouch(input.name);
      }
    };
    return (
      <Button type="success" onClick={onClick} wide>
        <FormattedMessage {...actionsMessages.addText} />
      </Button>
    );
  };

  renderFieldsArray = ({ fields, placeholder, id, untouch, type = 'text' }) => (
    <div>
      <Row>
        <Col xs={7}>
          <Field
            id={id}
            name={`new_${fields.name}`}
            placeholder={placeholder}
            type={type}
            component={renderInputText}
          />
          <Field
            name={fields.name}
            component={({ input, meta }) => {
              const { submitFailed, error } = meta;
              return submitFailed && error ? (
                <FieldError>{error}</FieldError>
              ) : null;
            }}
          />
        </Col>
        <Col xs={5}>
          <Field
            name={`new_${fields.name}`}
            arrayPush={fields.push}
            type={type}
            component={this.renderAddButton}
            untouch={untouch}
          />
        </Col>
      </Row>
      {fields.map((member, index) => {
        const removeMember = () => fields.remove(index);
        return (
          <Row key={member} style={{ marginTop: 8 }} middle="xs">
            <Col xs={7}>
              <Field name={member} type={type} component={renderInputText} />
            </Col>
            <Col xs={5}>
              <Icon
                name="trash-alt"
                source="fa"
                color="green"
                value={index}
                onClick={removeMember}
                button
                wide
              />
            </Col>
          </Row>
        );
      })}
    </div>
  );

  render() {
    const {
      handleSubmit,
      submitting,
      errorMessage,
      entityId,
      onCancel,
      showSaveButton,
      showDeleteButton,
      showCancelButton,
      intl: { formatMessage },
    } = this.props;
    const showButtons = showSaveButton || showDeleteButton || showCancelButton;
    const showPrivacyDialog = this.props.showContactsPrivacyDialog;

    return (
      <Form onSubmit={handleSubmit}>
        {errorMessage && <FormError>{errorMessage}</FormError>}

        <Row>
          <Col xs={12} md={6}>
            <FormControl
              label={formatMessage(messages.editFormNameLabel)}
              labelFor="contactPersonName"
            >
              <Field
                type="text"
                name="title"
                id="contactPersonName"
                placeholder={formatMessage(messages.editFormNamePlaceholder)}
                component={renderInputText}
              />
            </FormControl>
          </Col>
          <Col xs={12} md={6}>
            <FormControl
              label={formatMessage(messages.editFormSpokenLangsLabel)}
            >
              <LanguagesSelectField name="languages" searchable multi />
            </FormControl>
          </Col>
        </Row>

        <Row>
          <Col xs={12} md={6}>
            <FormControl
              label={formatMessage(messages.editFormPhonesLabel)}
              labelFor="contactPhones"
            >
              <FieldArray
                type="text"
                name="phones"
                id="contactPhones"
                placeholder={formatMessage(messages.editFormPhonesPlaceholder)}
                component={this.renderFieldsArray}
                untouch={this.props.untouch}
              />
            </FormControl>
          </Col>

          <Col xs={12} md={6}>
            <FormControl
              label={formatMessage(messages.editFormEmailsLabel)}
              labelFor="contactEmails"
            >
              <FieldArray
                type="email"
                name="emails"
                id="contactEmails"
                placeholder={formatMessage(messages.editFormEmailsPlaceholder)}
                component={this.renderFieldsArray}
                untouch={this.props.untouch}
              />
            </FormControl>
          </Col>
        </Row>

        {showButtons && (
          <Row end="xs" style={{ marginTop: 16 }}>
            <Col styleName="col--left privacy-col" auto>
              <button
                type="button"
                onClick={showPrivacyDialog}
                styleName="privacy-link"
              >
                <img src={privacyIcon} alt="Privacy icon" />
                <span>
                  <FormattedMessage
                    {...actionsMessages.learnAboutPrivacyButton}
                  />
                </span>
              </button>
            </Col>

            {showDeleteButton &&
              entityId && (
                <Col styleName="col--left" auto>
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

OrganiserContactForm.propTypes = propTypes;
OrganiserContactForm.defaultProps = defaultProps;

const EnhancedForm = reduxForm({
  form: 'contact',
  validate: values => {
    const { phones, emails, new_phones, new_emails } = values;
    const errors = {};
    const hasPhones = new_phones || !_.isEmpty(phones);
    const hasEmails = new_emails || !_.isEmpty(emails);
    if (!hasPhones && !hasEmails) {
      errors.new_phones = 'Phone or email required';
      errors.new_emails = 'Phone or email required';
    } else {
      if (!_.isEmpty(phones)) {
        errors.phones = [];
        phones.map((phone, index) => {
          if (!phone) errors.phones[index] = 'Invalid value';
        });
      }
      if (!_.isEmpty(emails)) {
        errors.emails = [];
        emails.map((v, index) => {
          if (!isEmail(v)) {
            errors.emails[index] = 'Invalid email';
          }
        });
      }
    }

    if (new_emails && !isEmail(new_emails)) {
      errors.new_emails = 'Invalid email';
    }

    return errors;
  },
})(OrganiserContactForm);

const entitiesSelector = makeSelectAllContacts();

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
      let phones = values.phones;
      let emails = values.emails;
      if (_.isEmpty(phones) && values.new_phones) {
        phones = [values.new_phones];
      }
      if (_.isEmpty(emails) && values.new_emails) {
        emails = [values.new_emails];
      }
      const requestData = {
        ...values,
        phones,
        emails,
      };
      if (entityId) {
        return dispatch(contactActions.update(entityId, requestData));
      }
      return dispatch(contactActions.create(requestData));
    },
    onDelete(entityId) {
      return dispatch(contactActions.delete(entityId));
    },
    showContactsPrivacyDialog: () =>
      dispatch(
        modalActions.showModal({
          component: ContactsPrivacyDialog,
        }),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(EnhancedForm),
);
