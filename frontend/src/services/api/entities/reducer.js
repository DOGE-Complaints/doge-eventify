import Immutable from 'seamless-immutable';
import { normalize } from 'normalizr';
import { handleActions, combineActions } from 'redux-actions';
import _ from 'lodash';

import { organiserSchema } from '../schemas';
import {
  DATA_CREATE_SUCCESS,
  DATA_LOAD_SUCCESS,
  DATA_UPDATE_SUCCESS,
  DATA_DELETE_SUCCESS,
} from '../constants';
import { USER_PROFILE_LOAD_SUCCESS } from '../user';

const I = Immutable.static;

const initialState = I.from({
  tags: {},
  tagsIds: [],
  tagsTree: [],

  formats: [],
  formatsTree: [],

  holidayBreaks: {},
  holidayBreaksIds: [],

  contacts: {},
  contactsIds: [],

  paymentOptions: {},
  paymentOptionsIds: [],

  organisers: {},
  organisersIds: [],

  places: {},
  placesIds: [],

  addresses: {},
  addressesIds: [],

  cities: {},
  citiesIds: [],

  urls: {},
  urlsIds: [],

  videoUrls: {},
  videoUrlsIds: [],

  priceCategories: {},
  priceCategoriesIds: [],

  media: {},
  mediaIds: [],

  events: {},
  eventsIds: [],

  pricePlans: [],

  affiches: {},
  affichesIds: [],

  ticketConfigs: [],
});

const cruActions = combineActions(
  DATA_CREATE_SUCCESS,
  DATA_LOAD_SUCCESS,
  DATA_UPDATE_SUCCESS,
);

export default handleActions(
  {
    [cruActions]: (state, { payload }) => {
      const entities = _.get(payload, ['entities']);
      if (!_.isNil(entities)) {
        return _.reduce(
          entities,
          (acc, val, key) =>
            I.update(
              acc,
              key,
              (a, b) => {
                if (_.isArray(a) && _.isArray(b)) {
                  return I.from(_.uniqBy([...a, ...b], 'id'));
                }

                if (_.isObject(a) && _.isObject(b)) {
                  return I.merge(a, b, { deep: true });
                }

                return I.merge(a, b);
              },
              val,
            ),
          state,
        );
      }
      return state;
    },
    [DATA_DELETE_SUCCESS]: (state, { payload, meta }) => {
      const entityKey = meta.entity;
      const entityIdsKey = `${entityKey}Ids`;
      const deletedEntityId = _.toNumber(
        _.isObject(payload) ? _.get(payload, 'id', '') : payload,
      );
      return I.merge(state, {
        [entityKey]: _.omit(state[entityKey], deletedEntityId),
        [entityIdsKey]: _.without(state[entityIdsKey], deletedEntityId),
      });
    },
    [USER_PROFILE_LOAD_SUCCESS]: (state, action) => {
      const { payload } = action;
      const userOrganisers = _.get(payload, 'organisers');

      if (!_.isEmpty(userOrganisers)) {
        const entities = _.get(normalize(userOrganisers, [organiserSchema]), [
          'entities',
        ]);
        if (!_.isNil(entities)) {
          return _.reduce(
            entities,
            (acc, val, key) =>
              I.update(
                acc,
                key,
                (a, b) => {
                  if (_.isArray(a) && _.isArray(b)) {
                    return I.from(_.uniqBy([...a, ...b], 'id'));
                  }

                  if (_.isObject(a) && _.isObject(b)) {
                    return I.merge(b, a, { deep: true });
                  }

                  return a || b;
                },
                val,
              ),
            state,
          );
        }
      }

      return state;
    },
  },
  initialState,
);
