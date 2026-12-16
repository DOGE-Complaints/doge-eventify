import { createSelector } from 'reselect';
import { getFormValues } from 'redux-form';
import _ from 'lodash';
import qs from 'query-string';

import dataStates from 'constants/dataStates';
import {
  makeSelectCitiesArray,
  makeSelectCities,
} from 'services/api/selectors';
import { makeSelectUserLatLngAsObject } from 'services/geolocation';
import { findNearestPoint } from 'utils/geo';

/**
 * Direct selector to the EventsView state domain
 */
const selectEventsViewDomain = () => state => state.eventsView;

/**
 * Other specific selectors
 */

export const makeSelectViewMode = () =>
  createSelector(selectEventsViewDomain(), domain => domain.viewMode);

export const makeSelectPaginatedInstances = () =>
  createSelector(selectEventsViewDomain(), domain => domain.instances);

export const makeSelectPoints = () =>
  createSelector(selectEventsViewDomain(), domain => domain.points);

export const makeSelectIsNewRequest = () =>
  createSelector(selectEventsViewDomain(), domain => domain.isNewRequest);

export const makeSelectInstances = () =>
  createSelector(makeSelectPaginatedInstances(), paginatedInstances =>
    _.flatMap(paginatedInstances),
  );

export const makeSelectDataState = () =>
  createSelector(selectEventsViewDomain(), domain => domain.dataState);

export const makeSelectIsDataLoading = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.loading,
  );

export const makeSelectIsDataLoaded = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.loaded,
  );

export const makeSelectIsDataError = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.error,
  );

export const makeSelectIsDataNotAsked = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.notAsked,
  );

export const makeSelectIsInitialLoad = () =>
  createSelector(selectEventsViewDomain(), domain => domain.isInitialLoad);

export const makeSelectCurrentPage = () =>
  createSelector(selectEventsViewDomain(), domain => domain.currentPage);

export const makeSelectTotalPages = () =>
  createSelector(selectEventsViewDomain(), domain => domain.totalPages);

export const makeSelectTotalEvents = () =>
  createSelector(selectEventsViewDomain(), domain => domain.totalEvents);

export const makeSelectCurrentCount = () =>
  createSelector(selectEventsViewDomain(), domain => domain.count);

export const makeSelectIsAllPagesLoaded = () =>
  createSelector(
    makeSelectCurrentPage(),
    makeSelectTotalPages(),
    (currentPage, totalPages) => currentPage === totalPages || totalPages === 0,
  );

export const makeSelectParams = () =>
  createSelector(selectEventsViewDomain(), domain => domain.params);

export const makeSelectRequestSource = () =>
  createSelector(selectEventsViewDomain(), domain => domain.requestSource);

const defaultCity = {
  name: 'Санкт-Петребург',
  lat: 59.9342802,
  lng: 30.3350986,
};
export const makeSelectNearestCity = () =>
  createSelector(
    makeSelectUserLatLngAsObject(),
    makeSelectCitiesArray(),
    (userCoords, cities = []) => {
      return findNearestPoint(userCoords || defaultCity, cities);
    },
  );

export const makeSelectCityFromFilter = () =>
  createSelector(
    makeSelectCities(),
    getFormValues('filter'),
    (cities, formValues) => {
      const cityIdFromForm = _.get(formValues, 'cityId', null);
      const selectedCity = cityIdFromForm
        ? _.find(cities, ['id', cityIdFromForm])
        : null;

      return _.isNil(selectedCity) ? null : selectedCity;
    },
  );

export default selectEventsViewDomain;
