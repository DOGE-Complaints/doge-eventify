import { createSelector } from 'reselect';

/**
 * Direct selector to the modalProvider state domain
 */
const selectModalProviderDomain = () => state => state.modalProvider;

/**
 * Other specific selectors
 */

const makeSelectStack = () =>
  createSelector(selectModalProviderDomain(), domain => domain.stack);

export default selectModalProviderDomain;

export { makeSelectStack };
