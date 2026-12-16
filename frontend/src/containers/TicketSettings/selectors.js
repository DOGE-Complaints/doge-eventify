import { createSelector } from 'reselect';
import _ from 'lodash';

import dataStates from 'constants/dataStates';

/**
 * Direct selector to the TicketSettings state domain
 */
const selectTicketSettingsDomain = () => state => state.ticketSettings;

/**
 * Other specific selectors
 */

export const makeSelectPaginatedTicketConfigs = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.ticketConfigs);

export const makeSelectTicketConfigs = () =>
  createSelector(makeSelectPaginatedTicketConfigs(), paginatedTicketConfigs =>
    _.flatMap(paginatedTicketConfigs),
  );

export const makeSelectDataState = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.dataState);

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

export const makeSelectCurrentPage = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.currentPage);

export const makeSelectTotalPages = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.totalPages);

export const makeSelectTotalTicketConfigs = () =>
  createSelector(
    selectTicketSettingsDomain(),
    domain => domain.totalTicketConfigs,
  );

export const makeSelectCurrentCount = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.count);

export const makeSelectIsAllPagesLoaded = () =>
  createSelector(
    makeSelectCurrentPage(),
    makeSelectTotalPages(),
    (currentPage, totalPages) => currentPage === totalPages || totalPages === 0,
  );

export const makeSelectParams = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.params);

export const makeSelectRequestSource = () =>
  createSelector(selectTicketSettingsDomain(), domain => domain.requestSource);

export default selectTicketSettingsDomain;
