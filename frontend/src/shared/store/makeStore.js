import { createStore } from 'redux';
import _ from 'lodash';

import session from 'shared/session/index';
import { mobileParser, setMobileDetect } from 'core/responsive';
import { initRouterState } from 'core/router';
import { setToken, initUser } from 'services/api/actions';
import { initGeolocation } from 'services/geolocation';
import { changeLocale, addMessages } from 'services/intl';
import { actions as uiFlagsActions } from 'containers/UIFlags';

import makeReducer from './makeReducer';
import makeEnhancer from './makeEnhancer';

const hydrateServerStore = (store, { req, session }) => {
  const { dispatch } = store;

  /**
   * Auth
   */
  if (session.token) {
    dispatch(setToken(session.token));
  }

  /**
   * User
   */
  let user = {};

  if (_.isObject(req.user)) {
    user = req.user;
  } else {
    if (session.languages) {
      user.languages = session.languages;
    }

    if (session.interfaceLocale) {
      user.interfaceLocale = session.interfaceLocale;
    }
  }

  dispatch(initUser(user));

  /**
   * Geolocation
   */
  if (_.isObject(req.geoData)) {
    dispatch(initGeolocation(req.geoData));
  }

  /**
   * Intl
   */
  const { locale, messages } = req;

  if (locale && _.isString(locale)) {
    dispatch(changeLocale(locale));
  }

  if (messages && _.isObject(messages)) {
    dispatch(addMessages({ locale, messages }));
  }

  /**
   * Router
   */
  store.dispatch(initRouterState(req.originalUrl));

  /**
   * Responsive: parse user agent for init responsive values
   */
  store.dispatch(setMobileDetect(mobileParser(req)));

  /**
   * UI flags
   */
  store.dispatch(uiFlagsActions.initFlags(session.uiFlags, true));
};

export default function makeStore(initialState = {}, ctx) {
  const { req, isServer } = ctx;
  const finalCtx = {
    ...ctx,
    session: session.all(req),
  };

  const store = createStore(
    makeReducer(),
    initialState,
    makeEnhancer(finalCtx),
  );

  if (isServer) {
    hydrateServerStore(store, finalCtx);
  }

  return store;
}
