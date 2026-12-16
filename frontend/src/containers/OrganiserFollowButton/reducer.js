/**
 *
 * OrganiserFollowButton reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';
import _ from 'lodash';

import { addFollowQueue, removeFollowQueue } from './actions';

const initialState = Immutable.from({
  queue: [],
});

const organiserFollowReducer = handleActions(
  {
    [addFollowQueue]: (state, { payload }) => {
      const newQueue = _.uniq(state.queue.concat(payload));
      return state.set('queue', newQueue);
    },
    [removeFollowQueue]: (state, { payload }) => {
      const newQueue = state.queue.filter(o => o !== payload);
      return state.set('queue', newQueue);
    },
  },
  initialState,
);

export default organiserFollowReducer;
