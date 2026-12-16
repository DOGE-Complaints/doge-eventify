import Immutable from 'seamless-immutable';
import { handleActions, combineActions } from 'redux-actions';

import jwt from 'shared/jwt';
import * as actionTypes from './actionTypes';

const I = Immutable.static;

// Combine actions for reducer
const startAuthenticating = combineActions(
  actionTypes.LOCAL_LOGIN_REQUEST,
  actionTypes.OAUTH_LOGIN_REQUEST,
);
const authenticatingSuccess = combineActions(
  actionTypes.LOCAL_LOGIN_SUCCESS,
  actionTypes.OAUTH_LOGIN_SUCCESS,
  actionTypes.EMAIL_CONFIRMATION_SUCCESS,
);
const authenticatingFailure = combineActions(
  actionTypes.LOCAL_LOGIN_FAILURE,
  actionTypes.OAUTH_LOGIN_FAILURE,
);

const initialState = I.from({
  token: null,
  error: false,
  isAuthenticating: false,
});

export default handleActions(
  {
    [actionTypes.TOKEN_SET]: (state, { payload: token }) => {
      const error = jwt.isTokenExpired(token);

      return I.merge(state, {
        ...state,
        token: error ? null : token,
        error,
        isAuthenticating: false,
      });
    },
    [actionTypes.TOKEN_REMOVE]: state => I.merge(state, initialState),

    [startAuthenticating]: state =>
      I.merge(state, {
        isAuthenticating: true,
      }),
    [authenticatingSuccess]: (state, { payload }) =>
      I.merge(state, {
        token: payload.token,
        error: null,
        isAuthenticating: false,
      }),
    [authenticatingFailure]: (state, { payload }) =>
      I.merge(state, {
        token: null,
        error: payload,
        isAuthenticating: false,
      }),
  },
  initialState,
);
