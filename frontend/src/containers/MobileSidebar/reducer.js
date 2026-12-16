/**
 *
 * MobileSidebar reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions, combineActions } from 'redux-actions';
import { ROUTE_CHANGE_START } from 'core/router';

import {
  openMobileSidebar,
  closeMobileSidebar,
  toggleMobileSidebar,
} from './actions';

const I = Immutable.static;

const initialState = Immutable.from({
  open: false,
});

const closeActions = combineActions(closeMobileSidebar, ROUTE_CHANGE_START);

const mobileSidebarReducer = handleActions(
  {
    [openMobileSidebar]: state => I.set(state, 'open', true),
    [closeActions]: state => I.set(state, 'open', false),
    [toggleMobileSidebar]: state => I.set(state, 'open', !state.open),
  },
  initialState,
);

export default mobileSidebarReducer;
