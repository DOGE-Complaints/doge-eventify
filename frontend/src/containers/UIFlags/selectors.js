import { createSelector } from 'reselect';
import _ from 'lodash';

/**
 * Direct selector to the UIFlags state domain
 */
const selectUIFlagsDomain = () => state => state.UIFlags;

/**
 * Other specific selectors
 */

export const makeSelectUIFlags = () =>
  createSelector(selectUIFlagsDomain(), domain =>
    _.omit(domain, 'initializedFromServer'),
  );

export const makeSelectInitializedFromServer = () =>
  createSelector(selectUIFlagsDomain(), domain => domain.initializedFromServer);

export default selectUIFlagsDomain;
