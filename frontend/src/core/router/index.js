import { withRouter } from 'next/router';
import {
  initRouterState,
  CALL_HISTORY_METHOD,
  ROUTE_CHANGE_START,
  ROUTE_CHANGE_COMPLETE,
  ROUTE_CHANGE_FAIL,
  push,
  pushRoute,
  replace,
  goBack,
  routerActions,
} from './actions';
import {
  selectRouterDomain,
  makeSelectLocation,
  makeSelectNextLocation,
  makeSelectPrevLocation,
  makeSelectState,
  makeSelectError,
} from './selectors';
import routerReducer from './reducer';
import storeEnhancer from './storeEnhancer';

export {
  initRouterState,
  CALL_HISTORY_METHOD,
  ROUTE_CHANGE_START,
  ROUTE_CHANGE_COMPLETE,
  ROUTE_CHANGE_FAIL,
  push,
  pushRoute,
  replace,
  goBack,
  routerActions,
  selectRouterDomain,
  makeSelectLocation,
  makeSelectNextLocation,
  makeSelectPrevLocation,
  makeSelectState,
  makeSelectError,
  routerReducer,
  storeEnhancer,
  withRouter,
};
