import { createSelector } from 'reselect';

export const selectRouterDomain = state => state.router;

export const makeSelectLocation = () =>
  createSelector(selectRouterDomain, router => router.location);

export const makeSelectPrevLocation = () =>
  createSelector(selectRouterDomain, router => router.prevLocation);

export const makeSelectNextLocation = () =>
  createSelector(selectRouterDomain, router => router.nextLocation);

export const makeSelectState = () =>
  createSelector(selectRouterDomain, router => router.state);

export const makeSelectError = () =>
  createSelector(selectRouterDomain, router => router.error);
