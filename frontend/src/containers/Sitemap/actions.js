/**
 *
 * Sitemap actions
 */

import axios from 'axios';
import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

import EvtConfig from 'core/evt-config';

const client = axios.create({
  baseURL: `${EvtConfig.stage.apiRootUrl}`,
  responseType: 'json',
  headers: {
    'Content-Type': 'application/json',
  },
});
const CancelToken = axios.CancelToken;

const duck = createReduxDuck('Sitemap');

const loadCountriesTypes = duck.defineSignals('LOAD_SITEMAP_COUNTRIES');
export const loadCountriesSuccess = createAction(loadCountriesTypes.success);

const loadCitiesTypes = duck.defineSignals('LOAD_SITEMAP_CITIES');
export const loadCitiesSuccess = createAction(loadCitiesTypes.success);

const loadEventsTypes = duck.defineSignals('LOAD_SITEMAP_EVENTS');
export const loadEventsSuccess = createAction(loadEventsTypes.success);

const loadEntitiesTypes = duck.defineSignals('LOAD_SITEMAP_ENTITIES');
export const loadEntitiesRequest = createAction(loadEntitiesTypes.request);
export const loadEntitiesFailure = createAction(loadEntitiesTypes.failure);

export function loadCountriesWithEvents() {
  return dispatch => {
    const requestSource = CancelToken.source();

    dispatch(loadEntitiesRequest());

    return client
      .get('/countries', {
        cancelToken: requestSource.token,
      })
      .then(({ data }) => {
        dispatch(loadCountriesSuccess(data));

        return data;
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          dispatch(loadEntitiesFailure());
        }
      });
  };
}

export function loadCitiesWithEvents(countryId) {
  return dispatch => {
    const requestSource = CancelToken.source();

    dispatch(loadEntitiesRequest());

    return client
      .get(`/cities/withEventsInCountry/${countryId}`, {
        cancelToken: requestSource.token,
      })
      .then(({ data }) => {
        dispatch(loadCitiesSuccess(data));

        return data;
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          dispatch(loadEntitiesFailure());
        }
      });
  };
}

export function loadEvents({ filterValues, page, limit = 12 }) {
  return dispatch => {
    const requestSource = CancelToken.source();

    dispatch(loadEntitiesRequest());

    return client
      .get('/locatedEventViews', {
        params: { filter: filterValues, page, limit },
        cancelToken: requestSource.token,
      })
      .then(resp => {
        dispatch(loadEventsSuccess(resp));

        return resp;
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          dispatch(loadEntitiesFailure());
        }
      });
  };
}
