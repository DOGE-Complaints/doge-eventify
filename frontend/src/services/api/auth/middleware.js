import { loadUserProfile } from '../user/actions';

import {
  LOCAL_LOGIN_SUCCESS,
  OAUTH_LOGIN_SUCCESS,
  EMAIL_CONFIRMATION_SUCCESS,
  RESET_PASSWORD_SUCCESS,
} from './actionTypes';

const makeMiddleware = signInActionTypes => ({
  dispatch,
}) => next => action => {
  const returnValue = next(action);

  if (typeof action === 'function') {
    return returnValue;
  }

  if (signInActionTypes.includes(action.type)) {
    dispatch(loadUserProfile());
  }

  return returnValue;
};

export default makeMiddleware([
  LOCAL_LOGIN_SUCCESS,
  OAUTH_LOGIN_SUCCESS,
  EMAIL_CONFIRMATION_SUCCESS,
  RESET_PASSWORD_SUCCESS,
]);
