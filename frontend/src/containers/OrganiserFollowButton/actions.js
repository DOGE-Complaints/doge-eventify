/**
 *
 * OrganiserFollowButton actions
 */

import { createAction } from 'redux-actions';

import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('OrganiserFollowButton');

export const addFollowQueue = createAction(duck.defineType('QUEUE_FOLLOW_ADD'));
export const removeFollowQueue = createAction(
  duck.defineType('QUEUE_FOLLOW_REMOVE'),
);
