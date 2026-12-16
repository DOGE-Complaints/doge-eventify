import { createSelector } from 'reselect';

export const selectAuthDomain = () => state => state.auth;

export const makeSelectToken = () =>
  createSelector(selectAuthDomain(), domain => domain.token);

export const makeSelectAuthError = () =>
  createSelector(selectAuthDomain(), domain => domain.error);

export const makeSelectIsAuthenticated = () =>
  createSelector(
    selectAuthDomain(),
    domain => typeof domain.token === 'string',
  );

export const makeSelectIsAuthenticating = () =>
  createSelector(selectAuthDomain(), domain => domain.isAuthenticating);
