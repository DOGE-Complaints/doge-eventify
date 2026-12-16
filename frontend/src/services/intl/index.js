/* eslint-disable no-console */
import Immutable from 'seamless-immutable';
import { createSelector } from 'reselect';
import { createAction, handleActions } from 'redux-actions';
import _ from 'lodash';
import moment from 'moment';

import session from 'shared/session';
import createReduxDuck from 'utils/reduxUtils';
import { addNotification } from 'core/notifications';
import { fetchTranslations } from './client';

const duck = createReduxDuck('Intl');
const I = Immutable.static;

/**
 * Selectors
 */
export const selectIntlDomain = state => state.intl;
export const makeSelectLocale = () =>
  createSelector(selectIntlDomain, intl =>
    _.toLower(_.get(intl, 'locale', 'en')),
  );
export const makeSelectAllMessages = () =>
  createSelector(selectIntlDomain, intl => _.get(intl, 'messages', {}));
export const makeSelectMessages = () =>
  createSelector(
    makeSelectLocale(),
    makeSelectAllMessages(),
    (locale, messages) => _.get(messages, locale, {}),
  );

/**
 * Actions
 */
export const LOCALE_CHANGE = duck.defineType('LOCALE_CHANGE');
export const changeLocale = createAction(LOCALE_CHANGE, locale => {
  session.set('interfaceLocale', locale);
  moment.locale(locale);
  return locale;
});

export const MESSAGES_ADD = duck.defineType('MESSAGES_ADD');
export const addMessages = createAction(MESSAGES_ADD);

export function loadTranslations(locale) {
  const selectAllMessages = makeSelectAllMessages();

  return (dispatch, getState) => {
    const messages = selectAllMessages(getState());
    const messagesExist = _.has(messages, locale);
    const promise = messagesExist
      ? Promise.resolve({ data: messages[locale] })
      : fetchTranslations(locale);

    return promise
      .then(({ data }) => {
        if (!messagesExist) {
          dispatch(addMessages({ locale, messages: data }));
        }

        return { payload: data, error: false };
      })
      .catch(err => ({
        payload: err,
        error: true,
      }));
  };
}

export function loadMessagesAndChangeLocale(locale, showNotification = true) {
  return dispatch => {
    let notification;
    let delay;

    if (showNotification) {
      // Avoiding flash of notification
      delay = setTimeout(() => {
        notification = dispatch(
          addNotification({
            message: 'Loading translations...',
            status: 'loading',
            dismissible: false,
            dismissAfter: 0,
          }),
        );
      }, 250);
    }

    return dispatch(loadTranslations(locale)).then(({ error }) => {
      clearTimeout(delay);

      if (!error) {
        dispatch(changeLocale(locale));
      }

      if (notification) {
        dispatch(
          addNotification({
            ...notification,
            dismissible: true,
            dismissAfter: 2000,
            status: error ? 'error' : 'success',
            message: error
              ? 'Translation load error'
              : 'Translation successfully loaded',
          }),
        );
      }
    });
  };
}

/**
 * Reducer
 */
const initialState = I.from({
  locale: 'en',
  messages: {},
});

export default handleActions(
  {
    [LOCALE_CHANGE]: (state, { payload }) => {
      if (!_.isString(payload) || _.isEmpty(payload)) {
        console.error(
          `Intl: LOCALE_CHANGE payload must be a non-empty string, got: ${
            payload
          }`,
        );
        return state;
      }

      return I.set(state, 'locale', _.toLower(payload));
    },

    [MESSAGES_ADD]: (state, { payload }) => {
      if (!_.isObject(payload)) {
        console.error(
          `Intl: MESSAGES_ADD payload must be a non-empty object, got: ${
            payload
          }`,
        );
        return state;
      }

      const { locale, messages } = payload;

      if (!_.isString(locale) || _.isEmpty(locale)) {
        console.error(
          `Intl: MESSAGES_ADD payload.locale must be a non-empty string, got: ${
            locale
          }`,
        );
        return state;
      }

      if (!_.isObject(messages) || _.isEmpty(messages)) {
        console.error(
          `Intl: MESSAGES_ADD payload.messages must be a non-empty object, got: ${
            messages
          }`,
        );
        return state;
      }

      return I.setIn(state, ['messages', locale], messages);
    },
  },
  initialState,
);
