import { createSelector } from 'reselect';
import Immutable from 'seamless-immutable';
import { denormalize } from 'normalizr';
import _ from 'lodash';

import { UserRoleEnum } from 'core/evt-enums';
import * as schemas from '../schemas';
import {
  makeSelectAddresses,
  makeSelectPlaces,
  makeSelectMedia,
  makeSelectTags,
  makeSelectAllUrls,
  makeSelectAllContacts,
  makeSelectAllHolidayBreaks,
  makeSelectEvents,
  makeSelectAllPaymentOptions,
} from '../entities/selectors';

export const makeSelectUser = () => state => state.user;

export const makeSelectUserLanguages = () =>
  createSelector(
    makeSelectUser(),
    user => (user ? _.get(user, 'languages') : []),
  );

export const makeSelectUserOrganisersIds = () =>
  createSelector(
    makeSelectUser(),
    user => (user ? _.get(user, 'organisersIds') : []),
  );

export const makeSelectActiveOrganiserId = () =>
  createSelector(
    makeSelectUser(),
    user => (user ? _.get(user, 'activeOrganiserId') : null),
  );

export const makeSelectNormalizedUserOrganisers = () =>
  createSelector(
    makeSelectUser(),
    user => (user ? _.get(user, 'organisers', []) : []),
  );

export const makeSelectUserOrganisers = () =>
  createSelector(
    makeSelectNormalizedUserOrganisers(),
    makeSelectAddresses(),
    makeSelectPlaces(),
    makeSelectMedia(),
    makeSelectTags(),
    makeSelectAllUrls(),
    makeSelectAllContacts(),
    makeSelectAllHolidayBreaks(),
    makeSelectEvents(),
    makeSelectAllPaymentOptions(),
    (
      organisers,
      addresses,
      places,
      media,
      tags,
      urls,
      contacts,
      holidayBreaks,
      events,
      paymentOptions,
    ) =>
      _.map(organisers, organiser => {
        const locations = _.get(organiser, 'locations', []).map(loc => {
          const address = _.has(loc, 'addressId')
            ? _.get(addresses, loc.addressId)
            : null;
          const place = _.has(loc, 'placeId')
            ? _.get(places, loc.placeId)
            : null;
          return {
            ...loc,
            address,
            place,
          };
        });

        const organiserEvents = _.get(organiser, 'events', [])
          .map(({ id }) => {
            const event = _.get(events, id);
            return _.isObject(event)
              ? denormalize(event, schemas.eventSchema, {
                  addresses,
                  places,
                  media,
                  tags,
                  urls,
                  contacts,
                  holidayBreaks,
                  events,
                  paymentOptions,
                })
              : null;
          })
          .filter(_.isObject);

        return {
          ...organiser,
          events: organiserEvents,
          locations,
        };
      }),
  );

export const makeSelectUserOrganisersCount = () =>
  createSelector(
    makeSelectUser(),
    user => (user ? _.get(user, 'organisersCount', null) : null),
  );

export const makeSelectUserOrganisersLoaded = () =>
  createSelector(
    makeSelectUserOrganisersCount(),
    makeSelectNormalizedUserOrganisers(),
    (count, organisers) => _.size(organisers) === count,
  );

export const makeSelectUserRoles = () =>
  createSelector(
    makeSelectUser(),
    user =>
      user
        ? _.get(user, 'roles', []).map(({ name }) => name.toUpperCase())
        : [UserRoleEnum.GUEST.name],
  );

export const makeSelectUserIsAdmin = () =>
  createSelector(makeSelectUserRoles(), (roles = []) =>
    roles.includes(UserRoleEnum.ADMIN.name),
  );

export const makeSelectUserId = () =>
  createSelector(makeSelectUser(), user => _.get(user, 'id'));

export const selectByActiveOrganiserId = (entities, activeOrganiserId) =>
  Immutable.without(entities, o => o.organiserId !== activeOrganiserId);
