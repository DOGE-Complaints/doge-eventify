import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { Field } from 'redux-form';
import { compose, withProps } from 'recompose';
import { connect } from 'react-redux';

import {
  actionsMessages,
  words,
  validationMessages,
  states,
  notificationTitles,
} from 'commonMessages';
import { addNotification, updateNotification } from 'core/notifications';
import { localSignUp as localSignUpAction } from 'services/api/actions';
import SignUpFormMessages from 'containers/AuthUI/components/SignUpForm/messages';
import Form from 'components/Form';
import InputCode from 'components/InputCode/render';
import Button from 'components/Button';
import { formView } from '../messages';
import styles from '../styles.scss';
import { makeFormHoc } from './formHoc';

function ConfirmEmail({
  handleSubmit,
  onChangeEmailClick,
  onResendClick,
  ...restProps
}) {
  return (
    <Form onSubmit={handleSubmit} onKeyPressEnter={handleSubmit}>
      <p>
        <Field
          name="email"
          component={({ input: { value } }) => (
            <FormattedHTMLMessage
              {...formView.emailConfirmationFieldCaption}
              values={{
                email: value,
              }}
            />
          )}
        />
      </p>

      <div styleName="confirm-email-form-group">
        <Field
          name="confirmationCode"
          styleName="input-code"
          inputClassName={styles['input-code__input']}
          onComplete={handleSubmit}
          component={InputCode}
        />

        <div styleName="confirm-email-controls">
          <Field
            name="email"
            component={({ input: { value } }) => (
              <button
                type="button"
                styleName="resend-code-btn"
                value={value}
                onClick={() => onResendClick({ ...restProps, email: value })}
              >
                <FormattedMessage {...SignUpFormMessages.resendCode} />
              </button>
            )}
          />

          <FormattedMessage {...words.or} />

          <button
            type="button"
            styleName="change-email-btn"
            onClick={onChangeEmailClick}
          >
            <FormattedMessage {...SignUpFormMessages.changeEmail} />
          </button>
        </div>
      </div>

      <div styleName="form-buttons">
        <div styleName="form-buttons__col">
          <Button type="success" onClick={handleSubmit} wide>
            <FormattedMessage {...actionsMessages.continue} />
          </Button>
        </div>
      </div>
    </Form>
  );
}

ConfirmEmail.propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onChangeEmailClick: PropTypes.func.isRequired,
  onResendClick: PropTypes.func.isRequired,
};

const formHoc = makeFormHoc({
  reduxForm: {
    validate: ({ confirmationCode }) => {
      const errors = {};

      if (!confirmationCode) {
        errors.confirmationCode = (
          <FormattedMessage {...validationMessages.invalidConfirmationCode} />
        );
      } else if (confirmationCode.length !== 4) {
        errors.confirmationCode = (
          <FormattedMessage {...validationMessages.error} />
        );
      }

      return errors;
    },
  },
});

const resendCodeRequestedNotification = addNotification({
  id: 'resendCodeStatus',
  status: 'default',
  message: (
    <span>
      <FormattedMessage {...states.sending} />...
    </span>
  ),
  dismissible: false,
});

const resendCodeSuccessNotification = updateNotification({
  id: 'resendCodeStatus',
  status: 'success',
  title: <FormattedMessage {...notificationTitles.success} />,
  message: <FormattedMessage {...formView.emailConfirmationCodeResended} />,
  dismissible: true,
});

const resendCodeFailNotification = updateNotification({
  id: 'resendCodeStatus',
  status: 'error',
  title: <FormattedMessage {...notificationTitles.error} />,
  message: 'Please, try again',
  dismissible: true,
});

export default compose(
  connect(null, { localSignUp: localSignUpAction }),
  withProps(originalProps => ({
    ...originalProps,

    onSubmit: (formValues, dispatch, form) =>
      new Promise(resolve => {
        resolve(formValues, dispatch, form);
      }),

    onResendClick: ({ email, ...form }) => {
      const { localSignUp, dispatch } = form;
      dispatch(resendCodeRequestedNotification);

      return localSignUp({ email }).then(({ error }) => {
        const notification = error
          ? resendCodeFailNotification
          : resendCodeSuccessNotification;
        dispatch(notification);
      });
    },
  })),
  formHoc,
)(ConfirmEmail);
