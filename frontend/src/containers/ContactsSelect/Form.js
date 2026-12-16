import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { Field, FieldArray, reduxForm } from 'redux-form';
import _ from 'lodash';
import { compose } from 'recompose';

import Icon from 'components/Icon';
import { Row, Col } from 'components/Grid';
import FormControl from 'components/FormControl';
import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import FieldError from 'components/FieldError';
import { LanguagesSelectField } from 'components/LanguagesSelect';
import { actions as modalActions } from 'containers/ModalProvider';
import ContactsPrivacyDialog from 'components/ContactsPrivacyDialog';
import { actionsMessages } from 'commonMessages';
import isEmail from 'validator/lib/isEmail';
import privacyIcon from './privacy.svg';
import messages from './messages';
import './styles.scss';

class AddContactForm extends React.Component {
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
      intl,
      errorMessage,
      onRequestCancel,
    } = this.props;
    const { formatMessage } = intl;
    const showPrivacyDialog = this.props.showContactsPrivacyDialog;

    return (
      <Form onSubmit={handleSubmit}>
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

        <Row end="xs">
          <Col styleName="privacy-col" auto>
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

AddContactForm.propTypes = {
  intl: intlShape.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  onRequestCancel: PropTypes.func.isRequired,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

AddContactForm.defaultProps = {
  errorMessage: '',
  submitting: false,
};

const formHoc = reduxForm({
  form: 'addContactForm',

  validate: values => {
    const { title, languages, phones, emails, new_phones, new_emails } = values;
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
});

function mapDispatchToProps(dispatch) {
  return {
    showContactsPrivacyDialog: () =>
      dispatch(
        modalActions.showModal({
          component: ContactsPrivacyDialog,
        }),
      ),
  };
}

export default compose(injectIntl, connect(null, mapDispatchToProps), formHoc)(
  AddContactForm,
);
