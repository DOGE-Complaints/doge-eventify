import { createSelector } from 'reselect';

/**
 * Direct selector to the addEvent state domain
 */
const selectAddEventDomain = () => state => state.addEvent;

/**
 * Other specific selectors
 */

const makeSelectAddEventShowEventLanguagesSelect = () =>
  createSelector(
    selectAddEventDomain(),
    domain => domain.showEventLanguagesSelect,
  );

const makeSelectAddEventDefaultDuration = () =>
  createSelector(selectAddEventDomain(), domain => domain.defaultDuration);

const makeSelectAddEventDefaultStartTime = () =>
  createSelector(selectAddEventDomain(), domain => domain.defaultStartTime);

const makeSelectAddEventDefaultEndTime = () =>
  createSelector(selectAddEventDomain(), domain => domain.defaultEndTime);

export default selectAddEventDomain;
export {
  selectAddEventDomain,
  makeSelectAddEventShowEventLanguagesSelect,
  makeSelectAddEventDefaultDuration,
  makeSelectAddEventDefaultStartTime,
  makeSelectAddEventDefaultEndTime,
};
