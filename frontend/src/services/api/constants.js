/**
 * Api constants
 */

import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('Api');

// Api endpoints root
export const API_ROOT =
  process.env.API_URL || 'https://dev.eventifyapp.com/api';

/**
 * Simple request types
 */
export const API_REQUEST = duck.defineType('REQUEST');
export const API_SUCCESS = duck.defineType('SUCCESS');
export const API_FAILURE = duck.defineType('FAILURE');

/**
 * CRUD action types
 */
export const [
  DATA_CREATE_REQUEST,
  DATA_CREATE_SUCCESS,
  DATA_CREATE_FAILURE,
] = duck.defineSignalsArray('DATA_CREATE');

export const [
  DATA_LOAD_REQUEST,
  DATA_LOAD_SUCCESS,
  DATA_LOAD_FAILURE,
] = duck.defineSignalsArray('DATA_LOAD');

export const [
  DATA_UPDATE_REQUEST,
  DATA_UPDATE_SUCCESS,
  DATA_UPDATE_FAILURE,
] = duck.defineSignalsArray('DATA_UPDATE');

export const [
  DATA_DELETE_REQUEST,
  DATA_DELETE_SUCCESS,
  DATA_DELETE_FAILURE,
] = duck.defineSignalsArray('DATA_DELETE');
