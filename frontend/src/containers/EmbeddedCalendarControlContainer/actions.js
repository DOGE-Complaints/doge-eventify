/**
 *
 * EmbeddeCalendarControlContainer actions
 */

import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('EmbeddeCalendarControlContainer');

export const changeCalendarStatus = createAction(
  duck.defineType('CHANGE_CALENDAR_STATUS'),
);
