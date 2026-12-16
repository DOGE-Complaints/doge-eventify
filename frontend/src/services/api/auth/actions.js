import { CALL_API, getJSON } from 'redux-api-middleware';
import { createAction } from 'redux-actions';
import _ from 'lodash';

import session from 'shared/session';
// import { makeSelectLocale } from 'services/intl';
// import { makeSelectUserLanguages } from 'services/api/selectors';
import { API_ROOT } from '../constants';
import { makeHeadersSelector } from '../helpers';
import {
  TOKEN_SET,
  TOKEN_REMOVE,
  LOCAL_LOGIN_REQUEST,
  LOCAL_LOGIN_SUCCESS,
  LOCAL_LOGIN_FAILURE,
  OAUTH_LOGIN_REQUEST,
  OAUTH_LOGIN_SUCCESS,
  OAUTH_LOGIN_FAILURE,
  LOCAL_SIGN_UP_REQUEST,
  LOCAL_SIGN_UP_SUCCESS,
  LOCAL_SIGN_UP_FAILURE,
  EMAIL_CONFIRMATION_REQUEST,
  EMAIL_CONFIRMATION_SUCCESS,
  EMAIL_CONFIRMATION_FAILURE,
  FORGOT_PASSWORD_REQUEST,
  FORGOT_PASSWORD_SUCCESS,
  FORGOT_PASSWORD_FAILURE,
  RESET_PASSWORD_REQUEST,
  RESET_PASSWORD_SUCCESS,
  RESET_PASSWORD_FAILURE,
  REFRESH_TOKEN_REQUEST,
  REFRESH_TOKEN_SUCCESS,
  REFRESH_TOKEN_FAILURE,
} from './actionTypes';

// Set/remove token
export const setToken = createAction(TOKEN_SET, token => {
  session.setToken(token);
  return token;
});
export const removeToken = createAction(TOKEN_REMOVE, () => {
  session.removeToken();
});

// Alias for logout
export { removeToken as logout };

// Local sign up
export const localSignUp = ({ email, signUpGeo }) => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/users/signup`,
    headers: makeHeadersSelector({ withOrganiser: false, withToken: false }),
    body: JSON.stringify({ email, signUpGeo }),
    types: [
      LOCAL_SIGN_UP_REQUEST,
      LOCAL_SIGN_UP_SUCCESS,
      {
        type: LOCAL_SIGN_UP_FAILURE,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...json,
            error: true,
          })),
      },
    ],
  },
});

// Email confirmation
// const selectInterfaceLanguage = makeSelectLocale();
// const selectUserLanguages = makeSelectUserLanguages();
export const emailConfirmation = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/users/confirmation`,
    headers: makeHeadersSelector({ withOrganiser: false, withToken: false }),
    body: JSON.stringify(data),
    types: [
      EMAIL_CONFIRMATION_REQUEST,
      {
        type: EMAIL_CONFIRMATION_SUCCESS,
        payload: (action, state, resp) => {
          const token = resp.headers.get('authorization');
          session.setToken(token);
          return { token };
        },
        // meta: (action, state, resp) => {
        //   const interfaceLanguage = selectInterfaceLanguage(state);
        //   const languages = selectUserLanguages(state);
        //   const token = resp.headers.get('authorization');
        //   return {
        //     authDeferAction: updateUserProfile({
        //       interfaceLanguage,
        //       languages,
        //       token,
        //     }),
        //   };
        // },
      },
      {
        type: EMAIL_CONFIRMATION_FAILURE,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...json,
            error: true,
          })),
      },
    ],
  },
});

// Local login
export const localLogin = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/auth/local`,
    headers: makeHeadersSelector({ withOrganiser: false, withToken: false }),
    body: JSON.stringify(data),
    types: [
      LOCAL_LOGIN_REQUEST,
      {
        type: LOCAL_LOGIN_SUCCESS,
        payload: (action, state, resp) => {
          const token = resp.headers.get('authorization');
          session.setToken(token);
          return { token };
        },
      },
      {
        type: LOCAL_LOGIN_FAILURE,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...json,
            error: true,
          })),
      },
    ],
  },
});

// OAuth login
export const oauthLogin = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/auth/social`,
    headers: makeHeadersSelector({ withOrganiser: false, withToken: false }),
    body: JSON.stringify(data),
    types: [
      OAUTH_LOGIN_REQUEST,
      {
        type: OAUTH_LOGIN_SUCCESS,
        payload: (action, state, resp) => {
          const token = resp.headers.get('authorization');
          session.setToken(token);
          return { token };
        },
      },
      OAUTH_LOGIN_FAILURE,
    ],
  },
});

// Forgot password
export const forgotPassword = email => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/users/forgotPassword`,
    headers: makeHeadersSelector({ withOrganiser: false, withToken: false }),
    body: JSON.stringify({ email }),
    types: [
      FORGOT_PASSWORD_REQUEST,
      FORGOT_PASSWORD_SUCCESS,
      {
        type: FORGOT_PASSWORD_FAILURE,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...json,
            error: true,
          })),
      },
    ],
  },
});

// Reset password
export const resetPassword = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/users/resetPassword`,
    headers: makeHeadersSelector({ withOrganiser: false, withToken: false }),
    body: JSON.stringify(data),
    types: [
      RESET_PASSWORD_REQUEST,
      {
        type: RESET_PASSWORD_SUCCESS,
        payload: (action, state, resp) => {
          if (_.get(action, ['payload', 'error'])) return getJSON(resp);
          const token = resp.headers.get('authorization');
          session.setToken(token);
          return Promise.resolve({ token });
        },
      },
      {
        type: RESET_PASSWORD_FAILURE,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...json,
            error: true,
          })),
      },
    ],
  },
});

// Refresh token
export const refreshToken = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/users/me/refresh`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      REFRESH_TOKEN_REQUEST,
      {
        type: REFRESH_TOKEN_SUCCESS,
        payload: (action, state, resp) => {
          const token = resp.headers.get('authorization');
          session.setToken(token);
          return token;
        },
      },
      REFRESH_TOKEN_FAILURE,
    ],
  },
});
