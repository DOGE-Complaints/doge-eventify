import { createAction } from 'redux-actions';

import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('Geo');

export const GEOLOCATION_INIT = duck.defineType('GEOLOCATION_INIT');
export const LATLNG_CHANGE = duck.defineType('LATLNG_CHANGE');

export const initGeolocation = createAction(GEOLOCATION_INIT);
export const changeLatLng = createAction(LATLNG_CHANGE);
