import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('User');

export const USER_INIT = duck.defineType('USER_INIT');

export const [
  USER_PROFILE_LOAD_REQUEST,
  USER_PROFILE_LOAD_SUCCESS,
  USER_PROFILE_LOAD_FAILURE,
] = duck.defineSignalsArray('USER_PROFILE_LOAD');

export const [
  USER_PROFILE_UPDATE_REQUEST,
  USER_PROFILE_UPDATE_SUCCESS,
  USER_PROFILE_UPDATE_FAILURE,
] = duck.defineSignalsArray('USER_PROFILE_LOAD');

export const ACTIVE_ORGANISER_ID_CHANGE = duck.defineType(
  'ACTIVE_ORGANISER_ID_CHANGE',
);

export const USER_LANGUAGES_CHANGE = duck.defineType('USER_LANGUAGES_CHANGE');
