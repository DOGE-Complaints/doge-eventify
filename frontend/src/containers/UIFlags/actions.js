/**
 *
 * WithUIFlags actions
 */

import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('WithUIFlags');

export const setBoolFlag = createAction(duck.defineType('FLAG_SET'));

export const removeBoolFlag = createAction(duck.defineType('FLAG_REMOVE'));

export const initFlags = createAction(
  duck.defineType('FLAGS_INIT'),
  flags => flags,
  (flags, fromServer = false) => ({
    fromServer,
  }),
);
