/**
 *
 * ModalProvider reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';

import { showModal, hideModal, hideLastModal, hideAllModals } from './actions';

const initialState = Immutable.from({
  stack: [],
});

const modalProviderReducer = handleActions(
  {
    [showModal]: (state, { payload }) =>
      Immutable.merge(state, {
        stack: state.stack.concat({
          id: new Date().valueOf(),
          props: payload,
        }),
      }),
    [hideModal]: (state, { payload }) =>
      Immutable.merge(state, {
        stack: state.stack.filter(({ id }) => id !== payload),
      }),
    [hideLastModal]: state =>
      Immutable.merge(state, {
        stack: state.stack.slice(0, -1),
      }),
    [hideAllModals]: state =>
      Immutable.merge(state, {
        stack: [],
      }),
  },
  initialState,
);

export default modalProviderReducer;
