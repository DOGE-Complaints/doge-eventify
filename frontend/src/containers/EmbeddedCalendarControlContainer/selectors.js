import { createSelector } from 'reselect';
import _ from 'lodash';

/**
 * Direct selector to the EmbeddedCalendarControl state domain
 */
const selectEmbeddedCalendarControlDomain = () => state =>
  state.embeddedCalendarControl;

/**
 * Other specific selectors
 */

const makeSelectCalendarStatus = () =>
  createSelector(selectEmbeddedCalendarControlDomain(), domain =>
    _.get(domain, 'calendarStatus'),
  );

const makeSelectCalendarStatusById = () =>
  createSelector(
    makeSelectCalendarStatus(),
    (state, props) => _.get(props, 'organiserId'),
    (calendarStatus, organiserId) => _.get(calendarStatus, organiserId),
  );

export default selectEmbeddedCalendarControlDomain;

export { makeSelectCalendarStatus, makeSelectCalendarStatusById };
