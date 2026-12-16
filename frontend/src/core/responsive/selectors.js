import { createSelector } from 'reselect';

export const selectResponsiveDomain = state => state.responsive;

export const makeSelectIsMobile = () =>
  createSelector(selectResponsiveDomain, domain => domain.mobile);

export const makeSelectIsPhone = () =>
  createSelector(selectResponsiveDomain, domain => domain.phone);

export const makeSelectIsTablet = () =>
  createSelector(selectResponsiveDomain, domain => domain.tablet);

export const makeSelectIsDesktop = () =>
  createSelector(selectResponsiveDomain, domain => domain.desktop);
