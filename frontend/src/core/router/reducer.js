import { handleActions } from 'redux-actions';
import Immutable from 'seamless-immutable';

import { routerStates } from './constants';
import {
  ROUTE_CHANGE_START,
  ROUTE_CHANGE_COMPLETE,
  ROUTE_CHANGE_FAIL,
  initRouterState,
} from './actions';

const I = Immutable.static;

const initialState = Immutable.from({
  state: routerStates.INITIAL,
  location: null,
  nextLocation: null,
  prevLocation: null,
  error: null,
});

export default handleActions(
  {
    [initRouterState]: (state, { payload }) => {
      return I.merge(state, {
        location: payload,
      });
    },
    [ROUTE_CHANGE_START]: (state, { payload }) => {
      return I.merge(state, {
        state: routerStates.TRANSITIONING,
        nextLocation: payload,
        error: null,
      });
    },
    [ROUTE_CHANGE_COMPLETE]: (state, { payload }) => {
      return I.merge(state, {
        state: routerStates.TRANSITIONED,
        nextLocation: null,
        location: payload,
        prevLocation: state.location,
        error: null,
      });
    },
    [ROUTE_CHANGE_FAIL]: (state, { payload }) => {
      return I.merge(state, {
        state: routerStates.TRANSITIONED,
        nextLocation: null,
        error: payload.cancelled ? null : payload.message,
      });
    },
  },
  initialState,
);
