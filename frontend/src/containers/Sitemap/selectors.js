import { createSelector } from 'reselect';

import dataStates from 'constants/dataStates';

/**
 * Direct selector to the Sitemap state domain
 */
const selectSitemapDomain = () => state => state.sitemap;

/**
 * Other specific selectors
 */

const makeSelectSitemapCountries = () =>
  createSelector(selectSitemapDomain(), domain => domain.countries);

const makeSelectSitemapCities = () =>
  createSelector(selectSitemapDomain(), domain => domain.cities);

const makeSelectSitemapEvents = () =>
  createSelector(selectSitemapDomain(), domain => domain.events);

const makeSelectSitemapEventsHeaders = () =>
  createSelector(selectSitemapDomain(), domain => domain.eventsHeaders);

const makeSelectDataState = () =>
  createSelector(selectSitemapDomain(), domain => domain.dataState);

const makeSelectIsDataLoading = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.loading,
  );

const makeSelectIsDataLoaded = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.loaded,
  );

const makeSelectIsDataError = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.error,
  );

const makeSelectIsDataNotAsked = () =>
  createSelector(
    makeSelectDataState(),
    dataState => dataState === dataStates.notAsked,
  );

export {
  makeSelectSitemapCountries,
  makeSelectSitemapCities,
  makeSelectSitemapEvents,
  makeSelectSitemapEventsHeaders,
  makeSelectIsDataLoading,
  makeSelectIsDataLoaded,
  makeSelectIsDataError,
  makeSelectIsDataNotAsked,
};
