import { createSelector } from 'reselect';

/**
 * Direct selector to the userLanguagesSelectContainer state domain
 */
const makeSelectDomain = () => state => state.userLanguagesSelect;

/**
 * Other specific selectors
 */

const makeSelectModalOpen = () =>
  createSelector(makeSelectDomain(), state => state.modalOpen);

export default makeSelectDomain;
export { makeSelectDomain, makeSelectModalOpen };
