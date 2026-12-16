import { reduxForm } from 'redux-form';
import { compose, mapProps } from 'recompose';
import _ from 'lodash';

import { getApiErrorByCode } from 'core/runtime-errors';
import { withWizard } from 'components/Wizard';

export const makeReduxFormEnhance = (props = {}) =>
  reduxForm({
    ...props,
    form: 'createProfileWizard',
    destroyOnUnmount: false,
    forceUnregisterOnUnmount: true,
    enableReinitialize: true,
  });

export const reduxFormEnhance = makeReduxFormEnhance();

const propsEnhance = mapProps(originalProps => {
  const {
    onSubmit,
    onSubmitError,
    onSubmitSuccess,
    onSubmitFail,
    onComplete: originalOnComplete,
    wizard,
    ...props
  } = originalProps;

  const startPending = _.get(wizard, 'startPending') || _.noop;
  const stopPending = _.get(wizard, 'stopPending') || _.noop;

  const onComplete = _.isString(originalOnComplete)
    ? () => {
        /* wizard.goToStep(originalOnComplete) */
      }
    : originalOnComplete;
  const finalOnSubmitSuccess = onComplete || onSubmitSuccess;

  /* eslint-disable consistent-return */
  return {
    ...props,
    startPending,
    stopPending,
    onComplete,
    onSubmit: (formValues, dispatch, form) => {
      if (_.isFunction(onSubmit)) {
        startPending();

        return onSubmit(formValues, dispatch, form).then(
          ({ payload, error }) => {
            if (error) {
              const errorCode = _.get(payload, 'code');
              const apiError = getApiErrorByCode(errorCode);
              const data = {
                formValues,
                apiError,
                dispatch,
                payload,
                form,
              };

              return _.isFunction(onSubmitError) ? onSubmitError(data) : data;
            }

            return payload;
          },
        );
      }
    },
    onSubmitSuccess: (res, d, form) => {
      // TODO: if finalOnSubmitSuccess is string -> wizard goToStep(onComplete)

      if (_.isFunction(finalOnSubmitSuccess)) {
        return finalOnSubmitSuccess(res, d, form);
      }

      stopPending();
    },
    onSubmitFail: (res, d, form) => {
      if (_.isFunction(onSubmitFail)) {
        return onSubmitFail(res, d, form);
      }

      stopPending();
    },
  };
  /* eslint-enable consistent-return */
});

export const makeFormHoc = props => {
  const reduxFormProps = _.get(props, 'reduxForm', {});
  return compose(
    // withNotifications,
    withWizard,
    propsEnhance,
    makeReduxFormEnhance(reduxFormProps),
  );
};

const basicFormHoc = makeFormHoc();
export default basicFormHoc;
