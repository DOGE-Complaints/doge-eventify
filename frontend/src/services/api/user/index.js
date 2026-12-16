import {
  USER_INIT,
  ACTIVE_ORGANISER_ID_CHANGE,
  USER_LANGUAGES_CHANGE,
  USER_PROFILE_LOAD_FAILURE,
  USER_PROFILE_LOAD_REQUEST,
  USER_PROFILE_LOAD_SUCCESS,
  USER_PROFILE_UPDATE_FAILURE,
  USER_PROFILE_UPDATE_REQUEST,
  USER_PROFILE_UPDATE_SUCCESS,
} from './actionTypes';

import {
  initUser,
  changeActiveOrganiserId,
  changePassword,
  changeUserLanguages,
  loadUserOrganisers,
  loadUserProfile,
  updateUserProfile,
} from './actions';

import {
  makeSelectActiveOrganiserId,
  makeSelectNormalizedUserOrganisers,
  makeSelectUser,
  makeSelectUserId,
  makeSelectUserIsAdmin,
  makeSelectUserLanguages,
  makeSelectUserOrganisersIds,
  makeSelectUserOrganisers,
  makeSelectUserOrganisersCount,
  makeSelectUserOrganisersLoaded,
  makeSelectUserRoles,
  selectByActiveOrganiserId,
} from './selectors';

import userReducer from './reducer';

export {
  // Actions types
  USER_INIT,
  ACTIVE_ORGANISER_ID_CHANGE,
  USER_LANGUAGES_CHANGE,
  USER_PROFILE_LOAD_FAILURE,
  USER_PROFILE_LOAD_REQUEST,
  USER_PROFILE_LOAD_SUCCESS,
  USER_PROFILE_UPDATE_FAILURE,
  USER_PROFILE_UPDATE_REQUEST,
  USER_PROFILE_UPDATE_SUCCESS,
  // Actions
  initUser,
  changeActiveOrganiserId,
  changePassword,
  changeUserLanguages,
  loadUserOrganisers,
  loadUserProfile,
  updateUserProfile,
  // Selectors
  makeSelectActiveOrganiserId,
  makeSelectNormalizedUserOrganisers,
  makeSelectUser,
  makeSelectUserId,
  makeSelectUserIsAdmin,
  makeSelectUserLanguages,
  makeSelectUserOrganisersIds,
  makeSelectUserOrganisers,
  makeSelectUserOrganisersCount,
  makeSelectUserOrganisersLoaded,
  makeSelectUserRoles,
  selectByActiveOrganiserId,
};

export default userReducer;
