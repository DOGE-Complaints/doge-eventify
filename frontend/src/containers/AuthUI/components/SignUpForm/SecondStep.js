import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { Field } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import { compose, withHandlers } from 'recompose';
import _ from 'lodash';

import { emailConfirmation, localSignUp } from 'services/api/actions';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Form from 'components/Form';
import FormError from 'components/FormError';
import InputCode from 'components/InputCode';
import FormControl from 'components/FormControl';
import renderError from 'components/FieldError/render';
import GeolocationHiddenField from 'components/GeolocationHiddenField';
import renderInputPassword from 'components/InputPassword/render';

import reduxFormHoc from './reduxFormHoc';
import messages from './messages';
import './styles.scss';

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  previousStep: PropTypes.func.isRequired,
  onRequestResendCode: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,

  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
  array: PropTypes.any,
};

const defaultProps = {
  errorMessage: null,
  submitting: false,
  array: {},
};

class SignUpSecondStep extends React.Component {
  static renderFieldValue = field => (
    <span styleName="current-email">{field.input.value}</span>
  );

  static renderInputCode = field => {
    const { input, onComplete, meta: { touched, invalid, active } } = field;
    const isInvalid = touched && invalid && !active;
    const handleComplete = value => {
      input.onChange(value);
      onComplete(value);
    };

    return (
      <FormControl
        label={<FormattedMessage {...messages.codeLabel} />}
        labelFor="signUpConfCode"
      >
        <InputCode {...input} invalid={isInvalid} onComplete={handleComplete} />
        <Field
          name="email"
          component={SignUpSecondStep.renderResendCodeButton}
          onRequestResendCode={field.onRequestResendCode}
        />
      </FormControl>
    );
  };

  static renderResendCodeButton = field => {
    const email = field.input.value;
    const onClick = () => field.onRequestResendCode(email);

    return (
      <Button type="default" styleName="resend-code-btn" onClick={onClick}>
        <FormattedMessage {...messages.resendCode} />
      </Button>
    );
  };

  onChangeEmailClick = e => {
    e.preventDefault();
    const { array, previousStep } = this.props;

    array.remove('confirmationCode');
    previousStep();
  };

  focusPasswordInput = () => {
    if (this.passwordInput) {
      this.passwordInput.focus();
    }
  };

  storePasswordInputRef = input => {
    this.passwordInput = input;
  };

  render() {
    const {
      handleSubmit,
      onRequestResendCode,
      onCancel,
      errorMessage,
      submitting,
    } = this.props;

    return (
      <Form onSubmit={handleSubmit}>
        <p>
          <FormattedMessage {...messages.confirmationFormTitle} />
        </p>
        <p>
          <b>
            <Field name="email" component={SignUpSecondStep.renderFieldValue} />
          </b>
          <button
            type="button"
            styleName="change-email-link"
            onClick={this.onChangeEmailClick}
          >
            <FormattedMessage {...messages.changeEmail} />
          </button>
        </p>

        {errorMessage && <FormError>{errorMessage}</FormError>}

        <Field
          id="signUpConfCode"
          name="confirmationCode"
          component={SignUpSecondStep.renderInputCode}
          onRequestResendCode={onRequestResendCode}
          onComplete={this.focusPasswordInput}
        />

        <FormControl
          labelIntlMessage={messages.passwordLabel}
          labelFor="signUpPassword"
        >
          <Field
            id="signUpPassword"
            name="password"
            component={renderInputPassword}
            inputRef={this.storePasswordInputRef}
            autoComplete="new-password"
            withRef
          />
          <Field name="password" component={renderError} />
        </FormControl>

        <Row>
          <Col xs={6}>
            <Button onClick={onCancel} wide>
              <FormattedMessage {...messages.cancelButton} />
            </Button>
          </Col>

          <Col xs={6}>
            <Button
              type="success"
              onClick={handleSubmit}
              disabled={submitting}
              wide
            >
              <FormattedMessage {...messages.signUpButton} />
            </Button>
          </Col>
        </Row>

        <Field name="signUpGeo" component={GeolocationHiddenField} />
      </Form>
    );
  }
}

SignUpSecondStep.propTypes = propTypes;
SignUpSecondStep.defaultProps = defaultProps;

export default compose(
  connect(null, dispatch => ({
    onSubmit: data =>
      dispatch(emailConfirmation(data)).then(res => {
        if (res.error) {
          return Promise.reject(new Error(res.payload.code));
        }
        return res;
      }),
    onRequestResendCode: email =>
      dispatch(localSignUp({ email })).then(res => {
        if (res.error) {
          return Promise.reject(new Error(res.payload.code));
        }
        return res;
      }),
  })),

  withHandlers({
    onSubmitSuccess: ({ onSignup }) => (result, dispatch, form) => {
      if (_.isFunction(onSignup)) onSignup(result);
      form.reset();
    },
  }),

  reduxFormHoc,
)(SignUpSecondStep);
