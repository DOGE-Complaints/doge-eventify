import { createSelector } from 'reselect';

/**
 * Direct selector to the mobileSidebar state domain
 */
const selectMobileSidebarDomain = () => state => state.mobileSidebar;

/**
 * Other specific selectors
 */

const makeSelectMobileSidebarOpen = () =>
  createSelector(selectMobileSidebarDomain(), domain => domain.open);

export default makeSelectMobileSidebarOpen;
export { makeSelectMobileSidebarOpen };
