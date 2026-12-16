import { createSelector } from 'reselect';

/**
 * Direct selector to the OrganiserFollowButton state domain
 */
const makeSelectDomain = () => state => state.organiserFollow;

/**
 * Other specific selectors
 */

const makeSelectQueue = () =>
  createSelector(makeSelectDomain(), state => state.queue);

export default makeSelectDomain;
export { makeSelectDomain, makeSelectQueue };
