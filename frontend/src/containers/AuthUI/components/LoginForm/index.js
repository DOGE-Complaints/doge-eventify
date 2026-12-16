/**
 * LoginForm
 */

import { connect } from 'react-redux';
import { compose, withState, withHandlers } from 'recompose';
import _ from 'lodash';

import { localLogin } from 'services/api/actions';
import Form from './Form';

export default compose(
  connect(null, dispatch => ({
    onSubmit: data =>
      dispatch(localLogin(data)).then(res => {
        if (res.error) {
          return Promise.reject(new Error(res.payload.code));
        }
        return res;
      }),
  })),

  withState('errorMessage', 'setErrorMessage', null),

  withHandlers({
    onSubmitSuccess: ({ onLogin }) => (result, dispatch, form) => {
      if (_.isFunction(onLogin)) onLogin(result);
      form.reset();
    },
    onSubmitFail: ({ setErrorMessage }) => (e, d, submitError) => {
      if (submitError) {
        return setErrorMessage(_.get(submitError, 'message', ''));
      }
    },
  }),
)(Form);
