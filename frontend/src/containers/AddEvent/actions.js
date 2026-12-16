/**
 *
 * AddEvent actions
 */

import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('AddEvent');

// Event languages
export const changeEventLanguagesSelectVisibility = createAction(
  duck.defineType('EVENT_LANGUAGES_SELECT_VISIBILITY_CHANGE'),
  visible => visible,
);

// Default duration, start/end time,
export const changeDefaultDuration = createAction(
  duck.defineType('DEFAULT_DURATION_CHANGE'),
  duration => duration,
);

export const changeDefaultStartTime = createAction(
  duck.defineType('DEFAULT_START_TIME_CHANGE'),
  duration => duration,
);

export const changeDefaultEndTime = createAction(
  duck.defineType('DEFAULT_END_TIME_CHANGE'),
  duration => duration,
);
