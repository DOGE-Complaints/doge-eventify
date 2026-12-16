/**
 * Api actions
 */

import {
  setToken,
  removeToken,
  logout,
  localLogin,
  oauthLogin,
  localSignUp,
  emailConfirmation,
  forgotPassword,
  refreshToken,
  resetPassword,
} from './auth';
import {
  initUser,
  changeActiveOrganiserId,
  changePassword,
  changeUserLanguages,
  loadUserOrganisers,
  loadUserProfile,
  updateUserProfile,
} from './user';
import {
  addNewCity,
  addressActions,
  afficheActions,
  contactActions,
  cropOrganiserImages,
  deleteTags,
  emailSubscribePetersburg,
  eventActions,
  eventsByFilterActions,
  getCalendarPaymentUrl,
  getEventsAvailableLanguages,
  getNearestInstance,
  holidayBreakActions,
  loadAllTagsTree,
  loadAvailableCities,
  loadFormats,
  loadFormatsTree,
  loadPricePlans,
  loadTagsTree,
  organiserActions,
  organiserAliasCheck,
  paymentOptionActions,
  placeActions,
  priceCategoryActions,
  tagActions,
  uploadImages,
  urlActions,
  videoUrlsActions,
  ticketConfigActions,
} from './entities';

/**
 * Auth actions
 */
export {
  // Auth actions
  setToken,
  removeToken,
  logout,
  localLogin,
  oauthLogin,
  localSignUp,
  emailConfirmation,
  forgotPassword,
  refreshToken,
  resetPassword,
};

/**
 * User actions
 */
export {
  initUser,
  changeActiveOrganiserId,
  changePassword,
  changeUserLanguages,
  loadUserOrganisers,
  loadUserProfile,
  updateUserProfile,
};

/**
 * Entities actions
 */
export {
  addNewCity,
  addressActions,
  afficheActions,
  contactActions,
  cropOrganiserImages,
  deleteTags,
  emailSubscribePetersburg,
  eventActions,
  eventsByFilterActions,
  getCalendarPaymentUrl,
  getEventsAvailableLanguages,
  getNearestInstance,
  holidayBreakActions,
  loadAllTagsTree,
  loadAvailableCities,
  loadFormats,
  loadFormatsTree,
  loadPricePlans,
  loadTagsTree,
  organiserActions,
  organiserAliasCheck,
  paymentOptionActions,
  placeActions,
  priceCategoryActions,
  tagActions,
  uploadImages,
  urlActions,
  videoUrlsActions,
  ticketConfigActions,
};
