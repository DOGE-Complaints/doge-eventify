import PropTypes from 'prop-types';
import React from 'react';
import { Field, reduxForm } from 'redux-form';
import { FormattedMessage } from 'react-intl';

import { Row, Col } from 'components/Grid';
import Form from 'components/Form';
import Button from 'components/Button';
import renderInputText from 'components/InputText/render';
import FormError from 'components/FormError';
import FormControl from 'components/FormControl';
import renderError from 'components/FieldError/render';
import renderInputPassword from 'components/InputPassword/render';
import SocialAuth from 'containers/SocialAuth';

import messages from './messages';
import validate from './validate';
import './styles.scss';

const propTypes = {
  onLogin: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  onForgotPassword: PropTypes.func.isRequired,

  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
};

const defaultProps = {
  errorMessage: null,
  submitting: false,
};

class LoginForm extends React.PureComponent {
  renderForgotPasswordLink = () => {
    const { onForgotPassword } = this.props;
    return (
      <button
        type="button"
        styleName="forgot-password-btn"
        onClick={onForgotPassword}
      >
        <FormattedMessage {...messages.forgotPasswordButton} />
      </button>
    );
  };

  render() {
    const {
      handleSubmit,
      submitting,
      errorMessage,
      onForgotPassword,
      onLogin,
    } = this.props;

    const controlLink = onForgotPassword ? this.renderForgotPasswordLink : null;
    return (
      <div>
        <Form>
          {errorMessage && <FormError>{errorMessage}</FormError>}

          <FormControl
            labelIntlMessage={messages.emailLabel}
            labelFor="loginEmail"
          >
            <Field
              name="email"
              type="email"
              id="loginEmail"
              component={renderInputText}
            />
          </FormControl>

          <FormControl
            labelIntlMessage={messages.passwordLabel}
            labelFor="loginPassword"
            controlLink={controlLink}
          >
            <Field
              id="loginPassword"
              name="password"
              component={renderInputPassword}
            />
            <Field name="password" component={renderError} />
          </FormControl>

          <Row styleName="buttons-group">
            <Col xs={6}>
              <Button onClick={this.props.onCancel} wide>
                <FormattedMessage {...messages.cancelButton} />
              </Button>
            </Col>
            <Col xs={6}>
              <Button
                type="success"
                onClick={handleSubmit}
                disabled={submitting}
                submit
                wide
              >
                <FormattedMessage {...messages.loginButton} />
              </Button>
            </Col>
          </Row>
        </Form>

        <SocialAuth onLogin={onLogin} />
      </div>
    );
  }
}

LoginForm.propTypes = propTypes;
LoginForm.defaultProps = defaultProps;

export default reduxForm({
  form: 'login',
  validate,
})(LoginForm);
