import { createAction } from 'redux-actions';
import _ from 'lodash';

import createReduxDuck from 'utils/reduxUtils';
import { makeSelectIsMobile } from 'core/responsive';
// import { makeSelectLocation } from 'core/router';

const duck = createReduxDuck('AuthUI');

/**
 * Modal actions
 */
export const AUTH_MODAL_SHOW = duck.defineType('AUTH_MODAL_SHOW');
export const AUTH_MODAL_HIDE = duck.defineType('AUTH_MODAL_HIDE');

export const showAuthModal = createAction(AUTH_MODAL_SHOW);
export const hideAuthModal = createAction(AUTH_MODAL_HIDE);

/**
 * Router actions
 */
export const TO_AUTH_PAGE_REDIRECT = duck.defineType('TO_AUTH_PAGE_REDIRECT');
export const redirectToAuthPage = createAction(TO_AUTH_PAGE_REDIRECT);

/**
 * Common actions
 */
const makeRequestAction = tab => {
  const isMobileSelector = makeSelectIsMobile();
  // const locationSelector = makeSelectLocation();

  return () => (dispatch, getState) => {
    const isMobile = isMobileSelector(getState());
    const actionCreator = isMobile ? redirectToAuthPage : showAuthModal;

    return dispatch(
      actionCreator({
        tab,
      }),
    );
  };
};

export const requestLogin = makeRequestAction('login');
export const requestSingup = makeRequestAction('signup');
export const requestForgotPassword = makeRequestAction('forgotPassword');
