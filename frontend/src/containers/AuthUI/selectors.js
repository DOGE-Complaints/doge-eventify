import { createSelector } from 'reselect';

export const selectAuthUIDomain = state => state.authUI;

export const makeSelectModalShow = () =>
  createSelector(selectAuthUIDomain, domain => domain.modalShow);

export const makeSelectInitialTab = () =>
  createSelector(selectAuthUIDomain, domain => domain.initialTab);
