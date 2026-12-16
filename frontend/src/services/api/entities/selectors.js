import { createSelector } from 'reselect';
import Immutable from 'seamless-immutable';
import { denormalize } from 'normalizr';
import _ from 'lodash';

import * as schemas from '../schemas';
import {
  makeSelectActiveOrganiserId,
  selectByActiveOrganiserId,
} from '../user';

const I = Immutable.static;

export const selectEntitiesDomain = () => state => state.entities;

export const makeSelectTags = () =>
  createSelector(selectEntitiesDomain(), domain => domain.tags);

export const makeSelectTagsTree = () =>
  createSelector(selectEntitiesDomain(), domain => domain.tagsTree);

export const makeSelectFormats = () =>
  createSelector(selectEntitiesDomain(), domain => domain.formats);

export const makeSelectFormatsTree = () =>
  createSelector(selectEntitiesDomain(), domain => domain.formatsTree);

export const makeSelectMedia = () =>
  createSelector(selectEntitiesDomain(), domain => domain.media);

export const makeSelectAllHolidayBreaks = () =>
  createSelector(selectEntitiesDomain(), domain => domain.holidayBreaks);

export const makeSelectPricePlans = () =>
  createSelector(selectEntitiesDomain(), domain => domain.pricePlans);

export const makeSelectHolidayBreaks = () =>
  createSelector(
    makeSelectAllHolidayBreaks(),
    makeSelectActiveOrganiserId(),
    selectByActiveOrganiserId,
  );

export const makeSelectAllContacts = () =>
  createSelector(selectEntitiesDomain(), domain => domain.contacts);

export const makeSelectContacts = () =>
  createSelector(
    makeSelectAllContacts(),
    makeSelectActiveOrganiserId(),
    selectByActiveOrganiserId,
  );

export const makeSelectAllPaymentOptions = () =>
  createSelector(selectEntitiesDomain(), domain => domain.paymentOptions || {});

export const makeSelectPaymentOptions = () =>
  createSelector(
    makeSelectAllPaymentOptions(),
    makeSelectActiveOrganiserId(),
    selectByActiveOrganiserId,
  );

export const makeSelectNormalizedOrganisers = () =>
  createSelector(selectEntitiesDomain(), domain => domain.organisers);

export const makeSelectOrganisers = () =>
  createSelector(
    makeSelectNormalizedOrganisers(),
    makeSelectAddresses(),
    makeSelectPlaces(),
    makeSelectAllPaymentOptions(),
    (organisers, addresses, places, paymentOptions) =>
      _.reduce(
        organisers,
        (acc, organiser) => {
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
              paymentOptions: _.get(loc, 'paymentOptions', [])
                .map(id => _.get(paymentOptions, id, null))
                .filter(_.isObject),
            };
          });

          acc[organiser.id] = {
            ...organiser,
            locations,
          };

          return acc;
        },
        {},
      ),
  );

export const makeSelectAddresses = () =>
  createSelector(selectEntitiesDomain(), domain => domain.addresses);

export const makeSelectNormalizedPlaces = () =>
  createSelector(selectEntitiesDomain(), domain => domain.places);

export const makeSelectPlaces = () =>
  createSelector(
    makeSelectNormalizedPlaces(),
    makeSelectAddresses(),
    (places = {}, addresses = {}) => {
      if (places && addresses) {
        return _.reduce(
          places,
          (acc, place) => {
            acc[place.id] = {
              ...place,
              address: _.get(addresses, place.addressId),
            };
            return acc;
          },
          {},
        );
      }
      return places;
    },
  );

export const makeSelectPlace = id =>
  createSelector(makeSelectPlaces(), places => _.get(places, id, null));

export const makeSelectAllUrls = () =>
  createSelector(selectEntitiesDomain(), domain => domain.urls);

export const makeSelectUrls = () =>
  createSelector(
    makeSelectAllUrls(),
    makeSelectActiveOrganiserId(),
    selectByActiveOrganiserId,
  );

export const makeSelectAllVideoUrls = () =>
  createSelector(selectEntitiesDomain(), domain => domain.videoUrls);

export const makeSelectVideoUrls = () =>
  createSelector(
    makeSelectAllVideoUrls(),
    makeSelectActiveOrganiserId(),
    selectByActiveOrganiserId,
  );

export const makeSelectAllPriceCategories = () =>
  createSelector(selectEntitiesDomain(), domain => domain.priceCategories);

export const makeSelectPriceCategories = () =>
  createSelector(
    makeSelectAllPriceCategories(),
    makeSelectActiveOrganiserId(),
    selectByActiveOrganiserId,
  );

export const makeSelectEvents = () =>
  createSelector(selectEntitiesDomain(), domain => domain.events);

export const makeSelectHydratedEvents = () =>
  createSelector(
    selectEntitiesDomain(),
    makeSelectEvents(),
    (domain, events = []) =>
      _.map(events, event => denormalize(event, schemas.eventSchema, domain)),
  );

export const makeSelectEvent = id =>
  createSelector(
    makeSelectEvents(),
    makeSelectAddresses(),
    makeSelectPlaces(),
    makeSelectAllPaymentOptions(),
    (events, addresses, places, paymentOptions) => {
      let event = _.get(events, id);
      if (_.isObject(event)) {
        const finalLocations = event.locations.map(loc => ({
          ...loc,
          address: _.get(addresses, _.get(loc, 'addressId')),
          place: _.get(places, _.get(loc, 'placeId')),
          paymentOptions: _.get(loc, 'paymentOptions', [])
            .map(paymentOptionId =>
              _.get(paymentOptions, paymentOptionId, null),
            )
            .filter(_.isObject),
        }));
        event = I.set(event, 'locations', finalLocations);
      }
      return event;
    },
  );

export const makeSelectCities = () =>
  createSelector(selectEntitiesDomain(), domain => domain.cities);

export const makeSelectCitiesArray = () =>
  createSelector(makeSelectCities(), (cities = {}) => _.map(cities));

export const makeSelectAffiches = () =>
  createSelector(selectEntitiesDomain(), domain => domain.affiches);

export const makeSelectAffichesArray = () =>
  createSelector(makeSelectCities(), (affiches = {}) => _.map(affiches));

export const makeSelectTicketConfigs = () =>
  createSelector(selectEntitiesDomain(), domain => domain.ticketConfigs);
