import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';

import { AUTH_MODAL_SHOW, AUTH_MODAL_HIDE } from './actions';
import { tabs } from './constants';

const I = Immutable.static;

const initialState = I.from({
  modalShow: false,
  initialTab: 'login',
});

export default handleActions(
  {
    [AUTH_MODAL_SHOW]: (state, { payload }) => {
      let returnValue = I.set(state, 'modalShow', true);

      if (state.initialTab !== payload && tabs.includes(payload)) {
        returnValue = I.set(returnValue, 'initialTab', payload);
      }

      return returnValue;
    },
    [AUTH_MODAL_HIDE]: state => I.set(state, 'modalShow', false),
  },
  initialState,
);
