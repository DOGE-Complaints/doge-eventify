/**
 * ForgotPasswordForm
 */

import { connect } from 'react-redux';
import { compose, withState, withHandlers } from 'recompose';
import _ from 'lodash';

import { forgotPassword, resetPassword, setToken } from 'services/api/actions';
import Form from './Form';

export default compose(
  connect(null, dispatch => ({
    forgotPassword: data =>
      dispatch(forgotPassword(data.email)).then(res => {
        if (res.error) {
          return Promise.reject(new Error(res.payload.code));
        }
        return res;
      }),
    resetPassword: data =>
      dispatch(resetPassword(data)).then(res => {
        if (res.payload.error) {
          return Promise.reject(new Error(res.payload.code));
        }
        return res;
      }),
    setToken: token => dispatch(setToken(token)),
  })),

  withState('errorMessage', 'setErrorMessage', null),

  withHandlers({
    onSubmit: ({
      resetPassword,
      forgotPassword,
      resetPasswordToken,
      email: emailFromProps,
    }) => ({ password, email: emailFromForm }) => {
      const email = emailFromProps || emailFromForm;
      if (resetPasswordToken && password) {
        return resetPassword({ password, email, token: resetPasswordToken });
      }
      return forgotPassword({ email });
    },
    onSubmitSuccess: ({
      onResetPassword,
      onResetRequest,
      resetPasswordToken,
      setToken,
    }) => (res, d, form) => {
      form.reset();

      if (resetPasswordToken) {
        setToken(_.get(res, ['payload', 'token']));
        return onResetPassword(res, d, form);
      }
      return onResetRequest(res, d, form);
    },
    onSubmitFail: ({ setErrorMessage }) => (e, d, submitError) => {
      if (submitError) {
        return setErrorMessage(_.get(submitError, 'message', ''));
      }
    },
  }),
)(Form);
