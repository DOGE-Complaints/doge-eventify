import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('Auth');

/**
 * Actions types
 */

// Token
export const TOKEN_SET = duck.defineType('TOKEN_SET');
export const TOKEN_REMOVE = duck.defineType('TOKEN_REMOVE');
export { TOKEN_REMOVE as LOGOUT };

// Signup with email signals
export const [
  LOCAL_SIGN_UP_REQUEST,
  LOCAL_SIGN_UP_SUCCESS,
  LOCAL_SIGN_UP_FAILURE,
] = duck.defineSignalsArray('LOCAL_SIGN_UP');

// Email confirmation signals
export const [
  EMAIL_CONFIRMATION_REQUEST,
  EMAIL_CONFIRMATION_SUCCESS,
  EMAIL_CONFIRMATION_FAILURE,
] = duck.defineSignalsArray('EMAIL_CONFIRMATION');

// Local login signals
export const [
  LOCAL_LOGIN_REQUEST,
  LOCAL_LOGIN_SUCCESS,
  LOCAL_LOGIN_FAILURE,
] = duck.defineSignalsArray('LOCAL_LOGIN');

// OAuth login signals
export const [
  OAUTH_LOGIN_REQUEST,
  OAUTH_LOGIN_SUCCESS,
  OAUTH_LOGIN_FAILURE,
] = duck.defineSignalsArray('OAUTH_LOGIN');

// Forgot password signals
export const [
  FORGOT_PASSWORD_REQUEST,
  FORGOT_PASSWORD_SUCCESS,
  FORGOT_PASSWORD_FAILURE,
] = duck.defineSignalsArray('FORGOT_PASSWORD');

// Reset password signals
export const [
  RESET_PASSWORD_REQUEST,
  RESET_PASSWORD_SUCCESS,
  RESET_PASSWORD_FAILURE,
] = duck.defineSignalsArray('RESET_PASSWORD');

// Refresh token signals
export const [
  REFRESH_TOKEN_REQUEST,
  REFRESH_TOKEN_SUCCESS,
  REFRESH_TOKEN_FAILURE,
] = duck.defineSignalsArray('REFRESH_TOKEN');
