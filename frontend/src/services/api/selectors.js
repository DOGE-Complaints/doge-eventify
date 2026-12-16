import {
  selectAuthDomain,
  makeSelectToken,
  makeSelectAuthError,
  makeSelectIsAuthenticated,
  makeSelectIsAuthenticating,
} from './auth';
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
} from './user';
import {
  makeSelectAddresses,
  makeSelectAffiches,
  makeSelectAffichesArray,
  makeSelectAllContacts,
  makeSelectAllHolidayBreaks,
  makeSelectAllPaymentOptions,
  makeSelectAllPriceCategories,
  makeSelectAllUrls,
  makeSelectAllVideoUrls,
  makeSelectCities,
  makeSelectCitiesArray,
  makeSelectContacts,
  makeSelectEvent,
  makeSelectEvents,
  makeSelectFormats,
  makeSelectFormatsTree,
  makeSelectHolidayBreaks,
  makeSelectHydratedEvents,
  makeSelectMedia,
  makeSelectNormalizedOrganisers,
  makeSelectNormalizedPlaces,
  makeSelectOrganisers,
  makeSelectPaymentOptions,
  makeSelectPlace,
  makeSelectPlaces,
  makeSelectPriceCategories,
  makeSelectPricePlans,
  makeSelectTags,
  makeSelectTagsTree,
  makeSelectUrls,
  makeSelectVideoUrls,
  selectEntitiesDomain,
  makeSelectTicketConfigs,
} from './entities';

/**
 * Auth selectors
 */
export {
  selectAuthDomain,
  makeSelectToken,
  makeSelectAuthError,
  makeSelectIsAuthenticated,
  makeSelectIsAuthenticating,
};

/**
 * User selectors
 */
export {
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

/**
 * Entities selectors
 */
export {
  makeSelectAddresses,
  makeSelectAffiches,
  makeSelectAffichesArray,
  makeSelectAllContacts,
  makeSelectAllHolidayBreaks,
  makeSelectAllPaymentOptions,
  makeSelectAllPriceCategories,
  makeSelectAllUrls,
  makeSelectAllVideoUrls,
  makeSelectCities,
  makeSelectCitiesArray,
  makeSelectContacts,
  makeSelectEvent,
  makeSelectEvents,
  makeSelectFormats,
  makeSelectFormatsTree,
  makeSelectHolidayBreaks,
  makeSelectHydratedEvents,
  makeSelectMedia,
  makeSelectNormalizedOrganisers,
  makeSelectNormalizedPlaces,
  makeSelectOrganisers,
  makeSelectPaymentOptions,
  makeSelectPlace,
  makeSelectPlaces,
  makeSelectPriceCategories,
  makeSelectPricePlans,
  makeSelectTags,
  makeSelectTagsTree,
  makeSelectUrls,
  makeSelectVideoUrls,
  selectEntitiesDomain,
  makeSelectTicketConfigs,
};
