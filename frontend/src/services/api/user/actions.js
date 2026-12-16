import { CALL_API, getJSON } from 'redux-api-middleware';
import { createAction } from 'redux-actions';

import session from 'shared/session';
import { makeHeadersSelector } from '../helpers';
import { API_ROOT, API_REQUEST, API_SUCCESS, API_FAILURE } from '../constants';
import {
  USER_INIT,
  USER_PROFILE_LOAD_REQUEST,
  USER_PROFILE_LOAD_SUCCESS,
  USER_PROFILE_LOAD_FAILURE,
  USER_PROFILE_UPDATE_REQUEST,
  USER_PROFILE_UPDATE_SUCCESS,
  USER_PROFILE_UPDATE_FAILURE,
  ACTIVE_ORGANISER_ID_CHANGE,
  USER_LANGUAGES_CHANGE,
} from './actionTypes';

// Init user
export const initUser = createAction(USER_INIT);

// User profile load
export const loadUserProfile = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/users/me?with=roles`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      USER_PROFILE_LOAD_REQUEST,
      {
        type: USER_PROFILE_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
        /* TODO: dispatch(loadMessagesAndChangeLocale(payload.interfaceLocale)) */
      },
      USER_PROFILE_LOAD_FAILURE,
    ],
  },
});

// User profile update
export const updateUserProfile = ({ token, ...data }) => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/users/me`,
    headers: makeHeadersSelector({ withOrganiser: false, token }),
    body: JSON.stringify(data),
    types: [
      USER_PROFILE_UPDATE_REQUEST,
      {
        type: USER_PROFILE_UPDATE_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      USER_PROFILE_UPDATE_FAILURE,
    ],
  },
});

export const loadUserOrganisers = (
  { withEntities } = { withEntities: false },
) => {
  let endpoint = `${API_ROOT}/users/me/organisers`;
  if (withEntities) {
    endpoint +=
      '?with=contacts urls paymentOptions locations holidayBreaks priceCategories';
  }
  return {
    [CALL_API]: {
      method: 'GET',
      endpoint,
      headers: makeHeadersSelector({ withOrganiser: false }),
      types: [
        USER_PROFILE_LOAD_REQUEST,
        {
          type: USER_PROFILE_LOAD_SUCCESS,
          payload: (action, state, resp) =>
            getJSON(resp).then(json => ({ organisers: json })),
        },
        USER_PROFILE_LOAD_FAILURE,
      ],
    },
  };
};

export const changeActiveOrganiserId = createAction(ACTIVE_ORGANISER_ID_CHANGE);

export const changeUserLanguages = createAction(
  USER_LANGUAGES_CHANGE,
  languages => {
    session.set('languages', languages);
    return languages;
  },
);

// Change password
export const changePassword = ({ password, oldPassword }) => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/users/me/changePassword`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    body: JSON.stringify({ password, oldPassword }),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => {
          if (!resp.ok) {
            const error = new Error(resp.statusText);
            error.response = resp;
            throw error;
          } else {
            return getJSON(resp);
          }
        },
      },
      API_FAILURE,
    ],
  },
});
