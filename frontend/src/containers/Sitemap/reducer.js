/**
 *
 * Sitemap reducer
 */

import { handleActions } from 'redux-actions';

import dataStates from 'constants/dataStates';
import {
  loadEntitiesRequest,
  loadCountriesSuccess,
  loadCitiesSuccess,
  loadEventsSuccess,
  loadEntitiesFailure,
} from './actions';

const initialState = {
  dataState: dataStates.notAsked,
  countries: [],
  cities: [],
  events: [],
  eventsHeaders: {},
};

const sitemapReducer = handleActions(
  {
    [loadEntitiesRequest]: state => {
      return {
        ...state,
        dataState: dataStates.loading,
      };
    },

    [loadCountriesSuccess]: (state, { payload }) => {
      return {
        ...state,
        countries: payload,
        dataState: dataStates.loaded,
      };
    },
    [loadCitiesSuccess]: (state, { payload }) => {
      return {
        ...state,
        cities: payload,
        dataState: dataStates.loaded,
      };
    },
    [loadEventsSuccess]: (state, { payload }) => {
      const { headers, data } = payload;
      const page = parseInt(headers['x-current-page'], 10);
      const totalPages = parseInt(headers['x-total-pages'], 10);
      const totalEvents = parseInt(headers['x-total'], 10);
      const count = parseInt(headers['x-count'], 10);
      const eventsHeaders = {
        page,
        totalPages,
        totalEvents,
        count,
      };

      return {
        ...state,
        events: data,
        eventsHeaders,
        dataState: dataStates.loaded,
      };
    },

    [loadEntitiesFailure]: state => ({
      ...state,
      dataState: dataStates.error,
    }),
  },
  initialState,
);

export default sitemapReducer;
