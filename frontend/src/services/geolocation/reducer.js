import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';
import _ from 'lodash';

import { GEOLOCATION_INIT, LATLNG_CHANGE } from './actions';

const I = Immutable.static;

const initialState = I.from({
  country: null,
  city: null,
  latlng: null,
  accuracyRadius: null,
});

export default handleActions(
  {
    [GEOLOCATION_INIT]: (state, { payload }) => {
      if (!_.isObject(payload)) {
        console.error(
          `Geolocation: GEOLOCATION_INIT payload must be a object, got: ${
            payload
          }`,
        );
        return state;
      }

      return I.merge(state, payload);
    },

    [LATLNG_CHANGE]: (state, { payload }) => {
      if (!_.isArray(payload) || _.size(payload) !== 2) {
        console.error(
          `Geolocation: LATLNG_CHANGE payload must be a array with 2 items, got: ${
            payload
          }`,
        );
        return state;
      }

      return I.merge(state, payload);
    },
  },
  initialState,
);
