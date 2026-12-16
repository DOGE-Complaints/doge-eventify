import {
  TOKEN_SET,
  TOKEN_REMOVE,
  EMAIL_CONFIRMATION_FAILURE,
  EMAIL_CONFIRMATION_REQUEST,
  EMAIL_CONFIRMATION_SUCCESS,
  FORGOT_PASSWORD_FAILURE,
  FORGOT_PASSWORD_REQUEST,
  FORGOT_PASSWORD_SUCCESS,
  LOCAL_LOGIN_FAILURE,
  LOCAL_LOGIN_REQUEST,
  LOCAL_LOGIN_SUCCESS,
  LOCAL_SIGN_UP_FAILURE,
  LOCAL_SIGN_UP_REQUEST,
  LOCAL_SIGN_UP_SUCCESS,
  LOGOUT,
  OAUTH_LOGIN_FAILURE,
  OAUTH_LOGIN_REQUEST,
  OAUTH_LOGIN_SUCCESS,
  REFRESH_TOKEN_FAILURE,
  REFRESH_TOKEN_REQUEST,
  REFRESH_TOKEN_SUCCESS,
  RESET_PASSWORD_FAILURE,
  RESET_PASSWORD_REQUEST,
  RESET_PASSWORD_SUCCESS,
} from './actionTypes';

import {
  setToken,
  removeToken,
  logout,
  localLogin,
  oauthLogin,
  localSignUp,
  emailConfirmation,
  forgotPassword,
  refreshToken,
  resetPassword,
} from './actions';

import {
  selectAuthDomain,
  makeSelectToken,
  makeSelectAuthError,
  makeSelectIsAuthenticated,
  makeSelectIsAuthenticating,
} from './selectors';

import authReducer from './reducer';
import authMiddleware from './middleware';

export {
  // Actions types
  TOKEN_SET,
  TOKEN_REMOVE,
  EMAIL_CONFIRMATION_FAILURE,
  EMAIL_CONFIRMATION_REQUEST,
  EMAIL_CONFIRMATION_SUCCESS,
  FORGOT_PASSWORD_FAILURE,
  FORGOT_PASSWORD_REQUEST,
  FORGOT_PASSWORD_SUCCESS,
  LOCAL_LOGIN_FAILURE,
  LOCAL_LOGIN_REQUEST,
  LOCAL_LOGIN_SUCCESS,
  LOCAL_SIGN_UP_FAILURE,
  LOCAL_SIGN_UP_REQUEST,
  LOCAL_SIGN_UP_SUCCESS,
  LOGOUT,
  OAUTH_LOGIN_FAILURE,
  OAUTH_LOGIN_REQUEST,
  OAUTH_LOGIN_SUCCESS,
  REFRESH_TOKEN_FAILURE,
  REFRESH_TOKEN_REQUEST,
  REFRESH_TOKEN_SUCCESS,
  RESET_PASSWORD_FAILURE,
  RESET_PASSWORD_REQUEST,
  RESET_PASSWORD_SUCCESS,
  // Actions
  setToken,
  removeToken,
  logout,
  localLogin,
  oauthLogin,
  localSignUp,
  emailConfirmation,
  forgotPassword,
  refreshToken,
  resetPassword,
  // Selectors
  selectAuthDomain,
  makeSelectToken,
  makeSelectAuthError,
  makeSelectIsAuthenticated,
  makeSelectIsAuthenticating,
  // Middleware
  authMiddleware,
};

export default authReducer;
