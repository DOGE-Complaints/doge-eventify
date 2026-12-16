import Page from './Page';
import AuthForms from './Forms';
import AuthModal from './Modal';
import {
  showAuthModal,
  hideAuthModal,
  requestLogin,
  requestSingup,
  redirectToAuthPage,
  requestForgotPassword,
} from './actions';
import {
  selectAuthUIDomain,
  makeSelectModalShow as makeSelectAuthModalShow,
  makeSelectInitialTab as makeSelectAuthInitialTab,
} from './selectors';
import authUIReducer from './reducer';

export {
  showAuthModal,
  hideAuthModal,
  requestLogin,
  requestSingup,
  redirectToAuthPage,
  requestForgotPassword,
  selectAuthUIDomain,
  makeSelectAuthModalShow,
  makeSelectAuthInitialTab,
  authUIReducer,
  AuthForms,
  AuthModal,
};

export default Page;
