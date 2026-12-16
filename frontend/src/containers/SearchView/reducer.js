/* eslint-disable no-console */
import Immutable from 'seamless-immutable';
import { handleActions, combineActions } from 'redux-actions';
import _ from 'lodash';

import {
  INSTANCE_REGISTER,
  INSTANCE_UNREGISTER,
  INSTANCE_INIT,
} from './instanceActions';
import { layoutReducer, layoutInitialState } from './layout';
import * as layoutActionTypes from './layout/actionTypes';

const I = Immutable.static;
/**
 * Reducer
 */
const initialState = I.from({});

export default handleActions(
  {
    // Instance
    [INSTANCE_REGISTER]: (state, { payload }) => {
      if (!_.isString(payload) || _.isEmpty(payload)) {
        console.error(
          `INSTANCE_REGISTER payload must be a non-empty string, got: ${
            payload
          }`,
        );
        return state;
      }

      return I.set(state, payload, {
        initialized: false,
        layout: layoutInitialState,
      });
    },
    [INSTANCE_UNREGISTER]: (state, { payload }) => {
      if (!_.isString(payload) || _.isEmpty(payload)) {
        console.error(
          `INSTANCE_UNREGISTER payload must be a non-empty string, got: ${
            payload
          }`,
        );
        return state;
      }

      return I.without(state, payload);
    },
    [INSTANCE_INIT]: (state, { payload, meta }) => {
      const instance = _.get(meta, 'instance');
      if (!_.isString(instance) || _.isEmpty(instance)) {
        console.error(
          `INSTANCE_INIT instance must be a non-empty string, got: ${instance}`,
        );
        return state;
      }

      const instanceState = state[instance];
      const nextInstanceState = I.merge(instanceState, {
        initialized: true,
        layout: layoutReducer(instanceState.layout, {
          type: layoutActionTypes.LAYOUT_INIT,
          payload: payload.layout,
        }),
      });

      return I.set(state, instance, nextInstanceState);
    },
    [combineActions(..._.values(layoutActionTypes))]: (state, action) => {
      const instance = _.get(action, 'meta.instance');

      if (!_.has(state, instance)) return state;

      const instanceState = state[instance];
      const nextInstanceState = I.set(
        instanceState,
        'layout',
        layoutReducer(instanceState.layout, action),
      );

      return I.set(state, instance, nextInstanceState);
    },
  },
  initialState,
);
