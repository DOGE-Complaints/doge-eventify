/**
 * EventsView actions
 */

import axios from 'axios';
import { createAction } from 'redux-actions';
import { getFormValues } from 'redux-form';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import createReduxDuck from 'utils/reduxUtils';
import { buildRequestParams } from './helper';
import {
  makeSelectRequestSource,
  makeSelectIsDataLoading,
  makeSelectIsAllPagesLoaded,
  makeSelectParams,
  makeSelectCurrentPage,
  makeSelectViewMode,
} from './selectors';

const CancelToken = axios.CancelToken;
const duck = createReduxDuck('EventsView');
const requestSourceSelector = makeSelectRequestSource();
const isDataLoadingSelector = makeSelectIsDataLoading();
const isAllPageLoadedSelector = makeSelectIsAllPagesLoaded();
const paramsSelector = makeSelectParams();
const currentPageSelector = makeSelectCurrentPage();
const filterValuesSelector = getFormValues('filter');
const viewModeSelector = makeSelectViewMode();

export const changeViewMode = createAction(duck.defineType('VIEW_MODE_CHANGE'));
export const setViewModeMap = () => changeViewMode('map');
export const setViewModeList = () => changeViewMode('list');

const loadInstancesTypes = duck.defineSignals('LOAD_INSTANCES');
export const loadInstancesRequest = createAction(loadInstancesTypes.request);
export const loadInstancesSuccess = createAction(loadInstancesTypes.success);
export const loadInstancesFailure = createAction(loadInstancesTypes.failure);
export const loadInstancesCancel = createAction(
  duck.defineType('LOAD_INSTANCES_CANCEL'),
);

const client = axios.create({
  baseURL: `${EvtConfig.stage.apiRootUrl}`,
  responseType: 'json',
  headers: {
    'Content-Type': 'application/json',
  },
});

export function loadInstancesByFormValues(
  { formValues, page = 1, limit = 12, filterDemoProfiles = true } = {},
) {
  return (dispatch, getState) => {
    const requestSource = CancelToken.source();
    const state = getState();
    const isMobile = _.get(state, 'responsive.mobile');
    const params = buildRequestParams({
      formValues,
      page,
      limit: viewModeSelector(state) === 'map' ? 300 : limit,
      filterDemoProfiles,
    });
    const finalFilterParams = _.get(params, 'filter', '');
    const finalParams = {
      ...params,
      filter: finalFilterParams,
      fields: isMobile
        ? [
            'eventInstanceId',
            'eventId',
            'title',
            'dateFrom',
            'dateTo',
            'startsAt',
            'duration',
            'date',
            'weekDay',
            'weekNumber',
            'format',
            'formatId',
            'ageFrom',
            'ageTo',
            'languages',
            'schedulingType',
            'adultPresence',
            'address',
            'lat',
            'lng',
            'cover',
            'isFreeEvent',
            'prices',
          ].join(',')
        : undefined,
    };

    dispatch(loadInstancesRequest({ params: finalParams, requestSource }));

    return client
      .get('/locatedEventViews', {
        // .get('/eventInstanceViews', {
        params: finalParams,
        cancelToken: requestSource.token,
      })
      .then(resp => {
        return dispatch(loadInstancesSuccess(resp));
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          return dispatch(loadInstancesFailure(`${err.code}: ${err.message}`));
        }
      });
  };
}

export function loadInstances(
  {
    page = 1,
    limit = 12,
    filterDemoProfiles = true,
    fixedFilterValues = {},
    isNextPageLoad = false,
    clearPrevInstances = false,
    ignoreStatus = false,
  } = {},
) {
  return (dispatch, getState) => {
    const requestSource = CancelToken.source();
    const state = getState();
    const isMobile = _.get(state, 'viewport.isMobile');
    const requestParams = buildRequestParams({
      formValues: { ...filterValuesSelector(state), ...fixedFilterValues },
      page,
      limit,
      filterDemoProfiles,
      ignoreStatus,
    });

    const finalParams = {
      ...requestParams,
      fields: isMobile
        ? [
            'eventInstanceId',
            'eventId',
            'title',
            'dateFrom',
            'dateTo',
            'startsAt',
            'duration',
            'date',
            'weekDay',
            'weekNumber',
            'format',
            'formatId',
            'ageFrom',
            'ageTo',
            'languages',
            'schedulingType',
            'adultPresence',
            'address',
            'lat',
            'lng',
            'cover',
            'isFreeEvent',
            'prices',
          ].join(',')
        : undefined,
    };

    dispatch(loadInstancesRequest({ params: finalParams, requestSource }));

    return client
      .get('/locatedEventViews', {
        params: finalParams,
        cancelToken: requestSource.token,
      })
      .then(resp => {
        if (isNextPageLoad) {
          return dispatch(
            loadInstancesSuccess({ ...resp, clearPrevInstances }),
          );
        }

        return client
          .get('/events/points', {
            params: { filter: finalParams.filter },
          })
          .then(({ data: points }) => {
            return dispatch(
              loadInstancesSuccess({
                ...resp,
                points,
                clearPrevInstances,
              }),
            );
          });
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          dispatch(loadInstancesFailure(`${err.code}: ${err.message}`));
        }
      });
  };
}

export function cancelLoadInstances() {
  return (dispatch, getState) => {
    const state = getState();
    const requestSource = requestSourceSelector(state);
    const isDataLoading = isDataLoadingSelector(state);

    if (isDataLoading && _.has(requestSource, 'cancel')) {
      requestSource.cancel();

      return dispatch(loadInstancesCancel());
    }

    return Promise.resolve();
  };
}

export function loadInstancesNextPage(
  {
    filterDemoProfiles = true,
    fixedFilterValues = {},
    limit = 12,
    ignoreStatus = false,
  } = {},
) {
  return (dispatch, getState) => {
    const state = getState();
    const isAllPageLoaded = isAllPageLoadedSelector(state);

    if (isAllPageLoaded) return Promise.resolve();

    const currentPage = currentPageSelector(state);
    const params = paramsSelector(state);

    return dispatch(
      loadInstances({
        ...params,
        page: currentPage + 1,
        limit,
        filterDemoProfiles,
        ignoreStatus,
        fixedFilterValues,
        isNextPageLoad: true,
      }),
    );
  };
}

export function loadInstancesByPage(
  {
    filterDemoProfiles = true,
    fixedFilterValues = {},
    page,
    ignoreStatus = false,
  } = {},
) {
  return (dispatch, getState) => {
    const state = getState();

    const params = paramsSelector(state);

    return dispatch(
      loadInstances({
        ...params,
        page,
        filterDemoProfiles,
        fixedFilterValues,
        ignoreStatus,
        clearPrevInstances: true,
        isNextPageLoad: true,
      }),
    );
  };
}
