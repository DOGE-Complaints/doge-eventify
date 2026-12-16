/**
 *
 * AddEvent reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';

import {
  changeEventLanguagesSelectVisibility,
  changeDefaultDuration,
  changeDefaultStartTime,
  changeDefaultEndTime,
} from './actions';

export const initialState = Immutable.from({
  defaultDuration: 60,
  defaultStartTime: '10:00',
  defaultEndTime: '18:00',
  showEventLanguagesSelect: true,
});

const addEventReducer = handleActions(
  {
    [changeEventLanguagesSelectVisibility]: (state, action) => {
      // eslint-disable-line
      return Immutable.set(state, 'showEventLanguagesSelect', action.payload);
    },
    [changeDefaultDuration]: (state, action) =>
      Immutable.set(state, 'defaultDuration', action.payload),
    [changeDefaultStartTime]: (state, action) =>
      Immutable.set(state, 'defaultStartTime', action.payload),
    [changeDefaultEndTime]: (state, action) =>
      Immutable.set(state, 'defaultEndTime', action.payload),
  },
  initialState,
);

export default addEventReducer;
