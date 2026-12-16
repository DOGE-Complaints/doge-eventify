/**
 *
 * withUIFlags reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';
import _ from 'lodash';

import { defaultFlags } from './constants';
import { setBoolFlag, removeBoolFlag, initFlags } from './actions';

const I = Immutable.static;

const initialState = Immutable.from({
  ...defaultFlags,
  initializedFromServer: false,
});

const UIFlagsReducer = handleActions(
  {
    [initFlags]: (state, { payload, meta: { fromServer } }) => {
      let returnValue = state;

      if (_.isObject(payload)) {
        returnValue = I.merge(state, payload);

        if (fromServer) {
          returnValue = I.set(returnValue, 'initializedFromServer', true);
        }
      }

      return returnValue;
    },
    [setBoolFlag]: (state, { payload }) => I.set(state, payload, true),
    [removeBoolFlag]: (state, { payload }) => I.set(state, payload, false),
  },
  initialState,
);

export default UIFlagsReducer;
