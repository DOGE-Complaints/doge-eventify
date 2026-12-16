/**
 *
 * EmbeddeCalendarControlContainer reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';

import { changeCalendarStatus } from './actions';

const initialState = Immutable.from({
  calendarStatus: {},
});

const EmbeddeCalendarControlContainerReducer = handleActions(
  {
    [changeCalendarStatus]: (state, { payload }) =>
      Immutable.merge(state, {
        calendarStatus: { ...state.calendarStatus, ...payload },
      }),
  },
  initialState,
);

export default EmbeddeCalendarControlContainerReducer;
