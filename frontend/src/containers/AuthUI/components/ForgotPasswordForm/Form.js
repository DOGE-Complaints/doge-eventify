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
import renderInputPassword from 'components/InputPassword/render';

import messages from './messages';
import validate from './validate';
import './styles.scss';

class ForgorPasswordBaseForm extends React.PureComponent {
  render() {
    const {
      handleSubmit,
      submitting,
      errorMessage,
      resetPasswordToken,
      onCancel,
    } = this.props;
    const step = resetPasswordToken ? 2 : 1;

    return (
      <Form styleName="form">
        {errorMessage && (
          <FormError style={{ marginTop: 0 }}>{errorMessage}</FormError>
        )}

        {step === 1 && (
          <FormControl
            labelIntlMessage={messages.emailLabel}
            labelFor="forgotPasswordEmail"
          >
            <Field
              id="forgotPasswordEmail"
              name="email"
              type="email"
              component={renderInputText}
            />
          </FormControl>
        )}

        {step === 2 && (
          <FormControl
            labelIntlMessage={messages.passwordLabel}
            labelFor="forgotPasswordNewPassword"
          >
            <Field
              id="forgotPasswordNewPassword"
              name="password"
              component={renderInputPassword}
            />
          </FormControl>
        )}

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
              submit
              wide
            >
              {step === 1 ? (
                <FormattedMessage {...messages.continueButton} />
              ) : (
                <FormattedMessage {...messages.saveButton} />
              )}
            </Button>
          </Col>
        </Row>
      </Form>
    );
  }
}

ForgorPasswordBaseForm.propTypes = {
  handleSubmit: PropTypes.func,
  errorMessage: PropTypes.string,
  submitting: PropTypes.bool,
  onCancel: PropTypes.func,
  resetPasswordToken: PropTypes.string,
};

ForgorPasswordBaseForm.defaultProps = {
  errorMessage: null,
  submitting: false,
  onCancel: null,
  resetPasswordToken: null,
};

export default reduxForm({
  form: 'forgotPassword',
  validate,
})(ForgorPasswordBaseForm);
