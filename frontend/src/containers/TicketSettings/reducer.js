/**
 *
 * TicketSettings reducer
 */

import { handleActions } from 'redux-actions';
import _ from 'lodash';

import dataStates from 'constants/dataStates';

import {
  loadTicketConfigsRequest,
  loadTicketConfigsSuccess,
  loadTicketConfigsFailure,
  changeCurrentPage,
} from './actions';

const initialState = {
  dataState: dataStates.notAsked,
  TicketConfigs: {},
  points: [],
  currentPage: 1,
  totalPages: null,
  totalTicketConfigs: null,
  count: null,
  params: null,
  requestSource: null,
  error: null,
};

const ticketSettingsReducer = handleActions(
  {
    [loadTicketConfigsRequest]: (state, { payload }) => {
      return {
        ...state,
        dataState: dataStates.loading,
        requestSource: payload.requestSource,
        params: payload.params,
      };
    },

    [loadTicketConfigsSuccess]: (state, { payload }) => {
      const { headers, data } = payload;
      const page = parseInt(headers['x-current-page'], 10);
      const totalPages = parseInt(headers['x-total-pages'], 10);
      const totalTicketConfigs = parseInt(headers['x-total'], 10);
      const count = parseInt(headers['x-count'], 10);
      const finalData = _.isEmpty(data) ? {} : { [page]: data };
      const newTicketConfigs =
        count === 0 || page === 1
          ? finalData
          : { ...state.ticketConfigs, ...finalData };

      return {
        ...state,
        ticketConfigs: newTicketConfigs,
        dataState: dataStates.loaded,
        currentPage: page,
        totalPages,
        totalTicketConfigs,
        count,
      };
    },

    [loadTicketConfigsFailure]: (state, { payload }) => ({
      ...state,
      dataState: dataStates.error,
      error: payload,
    }),

    [changeCurrentPage]: (state, { payload }) => {
      return {
        ...state,
        currentPage: payload,
      };
    },
  },
  initialState,
);

export default ticketSettingsReducer;
