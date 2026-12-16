import { reduxForm } from 'redux-form';
import { compose, withState, withHandlers } from 'recompose';
import _ from 'lodash';

import validate from './validate';

const reduxFormEnhance = reduxForm({
  form: 'signUp',
  destroyOnUnmount: false,
  forceUnregisterOnUnmount: true,
  validate,
});

export default compose(
  withState('errorMessage', 'setErrorMessage', null),

  withHandlers({
    onSubmitFail: ({ setErrorMessage }) => (e, d, submitError) => {
      if (submitError) {
        return setErrorMessage(_.get(submitError, 'message', ''));
      }
    },
  }),

  reduxFormEnhance,
);
