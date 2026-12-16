import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { compose, withProps } from 'recompose';
import { Field, Fields, SubmissionError } from 'redux-form';
import _ from 'lodash';

import {
  validationMessages,
  notifications,
  states,
  notificationTitles,
} from 'commonMessages';
import {
  forgotPassword,
  localLogin,
  emailConfirmation,
} from 'services/api/actions';
import { addNotification, updateNotification } from 'core/notifications';
import LoginFormMessages from 'containers/AuthUI/components/LoginForm/messages';
import Form from 'components/Form';
import FieldError from 'components/FieldError/render';
import InputPassword from 'components/InputPassword/render';
import Button from 'components/Button';
import { formView } from '../messages';
import '../styles.scss';
import { makeFormHoc } from './formHoc';

function PasswordForm(props) {
  const { handleSubmit, requestForgotPassword } = props;
  const termsLink = '/terms';
  const privacyLink = '/privacy';

  return (
    <Form onSubmit={handleSubmit} onKeyPressEnter={handleSubmit}>
      <p>
        <Fields
          names={['email', 'confirmationCode']}
          component={fields => {
            const email = _.get(fields, 'email.input.value');
            const confirmationCode = _.get(
              fields,
              'confirmationCode.input.value',
            );
            return _.isEmpty(confirmationCode) ? (
              <FormattedMessage
                {...formView.putPasswordCaption}
                values={{ email }}
              />
            ) : (
              <FormattedMessage {...formView.createPasswordCaption} />
            );
          }}
        />
      </p>

      <div styleName="password-form-group">
        <div styleName="password-input">
          <Field name="password" component={InputPassword} />
        </div>

        <Fields
          names={['email', 'confirmationCode']}
          component={fields => {
            const email = _.get(fields, 'email.input.value');
            const confirmationCode = _.get(
              fields,
              'confirmationCode.input.value',
            );
            return (
              _.isEmpty(confirmationCode) && (
                <button
                  type="button"
                  styleName="forgot-password-btn"
                  onClick={() => requestForgotPassword({ ...props, email })}
                >
                  <FormattedMessage
                    {...LoginFormMessages.forgotPasswordButton}
                  />
                </button>
              )
            );
          }}
        />
      </div>

      <Field name="password" component={FieldError} />

      <div styleName="terms-paragraph">
        <FormattedHTMLMessage
          {...formView.termsAndConditions}
          values={{
            termsLink,
            privacyLink,
          }}
        />
      </div>

      <div styleName="form-buttons">
        <div styleName="form-buttons__col">
          <Button type="success" onClick={handleSubmit} wide>
            <FormattedMessage {...formView.finishCreatingAccount} />
          </Button>
        </div>
      </div>
    </Form>
  );
}

PasswordForm.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  requestForgotPassword: PropTypes.func.isRequired,
};

const forgotPasswordRequestedNotification = addNotification({
  id: 'forgotPasswordStatus',
  status: 'default',
  message: (
    <span>
      <FormattedMessage {...states.sending} />...
    </span>
  ),
  dismissible: false,
});

const forgotPasswordSuccessNotification = updateNotification({
  id: 'forgotPasswordStatus',
  status: 'success',
  title: <FormattedMessage {...notificationTitles.success} />,
  message: <FormattedMessage {...notifications.forgotPasswordSuccess} />,
  dismissible: true,
});

const forgotPasswordFailNotification = updateNotification({
  id: 'forgotPasswordStatus',
  status: 'error',
  title: <FormattedMessage {...notificationTitles.error} />,
  message: 'Please, try again',
  dismissible: true,
});

const formHoc = makeFormHoc({
  reduxForm: {
    validate: ({ password }) => {
      const errors = {};

      if (!password) {
        errors.password = <FormattedMessage {...validationMessages.error} />;
      } else if (password.length < 7) {
        errors.password = (
          <FormattedMessage
            {...validationMessages.passwordLength}
            values={{ number: 7 }}
          />
        );
      }

      return errors;
    },
  },
});

export default compose(
  withProps({
    onSubmit: ({ password, email, confirmationCode }, dispatch) => {
      const isLoginForm = !confirmationCode;
      const action = isLoginForm
        ? localLogin({ email, password })
        : emailConfirmation({ email, password, confirmationCode });

      return dispatch(action).then(({ payload, error }) => {
        if (error) {
          const errorCode = _.get(payload, 'code');
          const formErrors = { password: true };

          if (errorCode === 'LOGIN_FAILED') {
            formErrors.password = (
              <FormattedMessage {...validationMessages.wrongPassword} />
            );
          }

          throw new SubmissionError(formErrors);
        }

        return payload;
      });
    },

    requestForgotPassword: ({ email, dispatch }) => {
      dispatch(forgotPasswordRequestedNotification);

      return dispatch(forgotPassword(email)).then(({ error }) => {
        const notification = error
          ? forgotPasswordFailNotification
          : forgotPasswordSuccessNotification;
        dispatch(notification);
      });
    },
  }),
  formHoc,
)(PasswordForm);
