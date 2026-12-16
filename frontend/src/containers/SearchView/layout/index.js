import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';
import _ from 'lodash';

import {
  LAYOUT_INIT,
  SIDEBAR_SHOW,
  SIDEBAR_HIDE,
  SIDEBAR_ELEMENT_SHOW,
  SIDEBAR_ELEMENT_HIDE,
  HEADER_SHOW,
  HEADER_HIDE,
  HEADER_ELEMENT_SHOW,
  HEADER_ELEMENT_HIDE,
} from './actionTypes';

const I = Immutable.static;

export const layoutInitialState = I.from({
  header: {
    search: true,
    datePeriod: true,
    weekday: true,
    ageCategory: true,
    adultPresence: true,
    language: true,
  },
  sidebar: {
    map: true,
    city: true,
    place: true,
    format: true,
    tag: true,
  },
});

const headerHideState = I.from(
  _.mapValues(layoutInitialState.header, () => false),
);
const headerShowState = I.from(
  _.mapValues(layoutInitialState.header, () => true),
);
const sidebarHideState = I.from(
  _.mapValues(layoutInitialState.sidebar, () => false),
);
const sidebarShowState = I.from(
  _.mapValues(layoutInitialState.sidebar, () => true),
);

export const layoutReducer = handleActions(
  {
    [LAYOUT_INIT]: (state, { payload }) => {
      return I.merge(state, payload, { deep: true });
    },
    // Header
    [HEADER_SHOW]: state => {
      return I.set(state, 'header', headerShowState);
    },
    [HEADER_HIDE]: state => {
      return I.set(state, 'header', headerHideState);
    },
    [HEADER_ELEMENT_SHOW]: (state, { payload: element }) => {
      if (!_.has(layoutInitialState.header, element)) return state;

      return I.setIn(state, ['header', element], true);
    },
    [HEADER_ELEMENT_HIDE]: (state, { payload: element }) => {
      if (!_.has(layoutInitialState.header, element)) return state;

      return I.setIn(state, ['header', element], false);
    },
    // Sidebar
    [SIDEBAR_SHOW]: state => {
      return I.set(state, 'sidebar', sidebarShowState);
    },
    [SIDEBAR_HIDE]: state => {
      return I.set(state, 'sidebar', sidebarHideState);
    },
    [SIDEBAR_ELEMENT_SHOW]: (state, { payload: element }) => {
      if (!_.has(layoutInitialState.sidebar, element)) return state;

      return I.setIn(state, ['sidebar', element], true);
    },
    [SIDEBAR_ELEMENT_HIDE]: (state, { payload: element }) => {
      if (!_.has(layoutInitialState.sidebar, element)) return state;

      return I.setIn(state, ['sidebar', element], false);
    },
  },
  layoutInitialState,
);
