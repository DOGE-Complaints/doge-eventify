/**
 *
 * UserLanguagesSelectContainer reducer
 */

import { handleActions } from 'redux-actions';

import { openModal, closeModal } from './actions';

const initialState = {
  modalOpen: false,
};

const userLanguagesSelectReducer = handleActions(
  {
    [openModal]: state => ({
      ...state,
      modalOpen: true,
    }),
    [closeModal]: state => ({
      ...state,
      modalOpen: false,
    }),
  },
  initialState,
);

export default userLanguagesSelectReducer;
