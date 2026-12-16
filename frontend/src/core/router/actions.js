import { createAction } from 'redux-actions';
import urlParse from 'url-parse';
import _ from 'lodash';

import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('Router');

export const initRouterState = createAction(
  duck.defineType('ROUTER_STATE_INIT'),
  url => urlParse(url, true),
);

/**
 * This action type will be dispatched by the history actions below.
 */
export const CALL_HISTORY_METHOD = duck.defineType('CALL_HISTORY_METHOD');

/**
 * This action type will be dispatched when route change
 */
export const ROUTE_CHANGE_START = duck.defineType('ROUTE_CHANGE_START');
export const ROUTE_CHANGE_COMPLETE = duck.defineType('ROUTE_CHANGE_COMPLETE');
export const ROUTE_CHANGE_FAIL = duck.defineType('ROUTE_CHANGE_FAIL');

export const startChangeRoute = createAction(ROUTE_CHANGE_START);
export const completeChangeRoute = createAction(ROUTE_CHANGE_COMPLETE);
export const failChangeRoute = createAction(ROUTE_CHANGE_FAIL);

export const updateLocation = createAction(
  CALL_HISTORY_METHOD,
  (method, ...args) => ({
    method,
    args,
  }),
);

export const push = _.partial(updateLocation, 'push');
export const pushRoute = _.partial(updateLocation, 'pushRoute');
export const replace = _.partial(updateLocation, 'replace');
export const goBack = _.partial(updateLocation, 'goBack');

export const routerActions = { push, pushRoute, replace, goBack };
