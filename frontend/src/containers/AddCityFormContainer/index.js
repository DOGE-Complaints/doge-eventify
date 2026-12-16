/**
 *
 * AddCityFormContainer
 */

import React from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { SubmissionError } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';
import { addNotification } from 'core/notifications';

import { actions } from 'containers/ModalProvider';
import AddCityForm from 'components/AddCityForm';
import { addNewCity } from 'services/api/actions';
import { makeSelectUser } from 'services/api/selectors';
import { notificationTitles } from 'commonMessages';
import messages from './messages';

const userEmailSelector = createSelector(makeSelectUser(), user =>
  _.get(user, 'email'),
);

function mapStateToProps(state) {
  return {
    initialValues: {
      email: userEmailSelector(state),
    },
  };
}

function mapDispatchToProps(dispatch, ownProps) {
  return {
    onSubmit: data =>
      dispatch(addNewCity(data)).then(resp => {
        if (resp.error) {
          return Promise.reject(
            new SubmissionError({
              error: _.get(resp, ['payload', 'name']),
              message: _.get(resp, ['payload', 'response', 'message']),
              debug: _.get(resp, ['payload', 'response', 'debug']),
              asyncError: true,
            }),
          );
        }
        return resp;
      }),
    onSubmitSuccess: (r, d, form) => {
      form.reset();
      _.delay(() => {
        dispatch(
          addNotification({
            title: <FormattedMessage {...notificationTitles.thanks} />,
            message: <FormattedMessage {...messages.sentSuccessfully} />,
            status: 'success',
            dismissible: true,
            dismissAfter: 6000,
          }),
        );
      }, 500);
      dispatch(actions.hideAllModals());
      if (ownProps.onSubmitSuccess) ownProps.onSubmitSuccess();
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(AddCityForm);
