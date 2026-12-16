/**
 *
 * EventsView reducer
 */

import { handleActions } from 'redux-actions';
import _ from 'lodash';

import dataStates from 'constants/dataStates';
import {
  loadInstancesRequest,
  loadInstancesSuccess,
  loadInstancesFailure,
  loadInstancesCancel,
  changeViewMode,
} from './actions';

const initialState = {
  dataState: dataStates.notAsked,
  instances: {},
  points: [],
  currentPage: 1,
  totalPages: null,
  totalEvents: null,
  count: null,
  params: null,
  requestSource: null,
  error: null,
  viewMode: 'list',
  isNewRequest: true,
  isInitialLoad: true,
};

const eventsViewReducer = handleActions(
  {
    [changeViewMode]: (state, { payload }) => ({
      ...state,
      viewMode: payload,
    }),

    [loadInstancesRequest]: (state, { payload }) => {
      return {
        ...state,
        dataState: dataStates.loading,
        requestSource: payload.requestSource,
        params: payload.params,
        isNewRequest: !_.isEqual(
          _.omit(_.get(state, 'params'), ['page', 'limit']),
          _.omit(_.get(payload, 'params'), ['page', 'limit']),
        ),
      };
    },

    [loadInstancesSuccess]: (state, { payload }) => {
      const { headers, data, points, clearPrevInstances } = payload;
      const page = parseInt(headers['x-current-page'], 10);
      const totalPages = parseInt(headers['x-total-pages'], 10);
      const totalEvents = parseInt(headers['x-total'], 10);
      const count = parseInt(headers['x-count'], 10);
      const finalData = _.isEmpty(data) ? {} : { [page]: data };
      const newInstances =
        clearPrevInstances || count === 0 || page === 1
          ? finalData
          : { ...state.instances, ...finalData };

      return {
        ...state,
        instances: newInstances,
        points: points || state.points,
        dataState: dataStates.loaded,
        currentPage: page,
        totalPages,
        totalEvents,
        count,
        isNewRequest: false,
        isInitialLoad: false,
      };
    },

    [loadInstancesFailure]: (state, { payload }) => ({
      ...state,
      dataState: dataStates.error,
      error: payload,
      isNewRequest: false,
    }),

    [loadInstancesCancel]: state => ({
      ...state,
      dataState: dataStates.loaded,
      isNewRequest: false,
    }),
  },
  initialState,
);

export default eventsViewReducer;
