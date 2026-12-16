import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';

import { LOGOUT } from '../auth';
import {
  DATA_CREATE_SUCCESS,
  DATA_UPDATE_SUCCESS,
  DATA_DELETE_SUCCESS,
} from '../constants';
import {
  USER_INIT,
  USER_PROFILE_LOAD_SUCCESS,
  ACTIVE_ORGANISER_ID_CHANGE,
  USER_LANGUAGES_CHANGE,
} from './actionTypes';

const I = Immutable.static;

const initialState = I.from({
  organisers: [],
  languages: [EvtConfig.intl.defaultLocale],
  activeOrganiserId: null,
});

export default handleActions(
  {
    [USER_INIT]: (state, { payload }) => {
      const languages = payload.languages || state.languages;
      const activeOrganiserId =
        _.size(payload.organisersIds) === 1
          ? _.first(payload.organisersIds)
          : state.activeOrganiserId;

      return I.merge(state, {
        ...payload,
        languages: languages.length
          ? languages
          : [EvtConfig.intl.defaultLocale],
        activeOrganiserId,
      });
    },

    [USER_PROFILE_LOAD_SUCCESS]: (state, action) => {
      const { payload } = action;
      const languages = payload.languages || state.languages;
      const activeOrganiserId =
        _.get(payload, ['organisers', 'length']) === 1
          ? payload.organisers[0].id
          : state.activeOrganiserId;
      const organisers = _.map(
        _.merge(
          _.keyBy(_.get(state, 'organisers', []), 'id'),
          _.keyBy(_.get(payload, 'organisers', []), 'id'),
        ),
      );

      return I.merge(state, {
        ...payload,
        organisers,
        languages: languages.length
          ? languages
          : [EvtConfig.intl.defaultLocale],
        activeOrganiserId,
      });
    },

    [DATA_CREATE_SUCCESS]: (state, action) => {
      const { payload } = action;
      const isCreateOrganiser = _.eq(
        _.get(action, ['meta', 'entity']),
        'organisers',
      );

      if (isCreateOrganiser) {
        const stateOrganisers = _.get(state, 'organisers') || [];
        const newOrganiser = payload.entities.organisers[payload.result];

        const newOrganisers = _.isObject(newOrganiser)
          ? _.concat(stateOrganisers, newOrganiser)
          : stateOrganisers;

        const newActiveOrganiserId =
          newOrganisers.length === 1
            ? _.first(newOrganisers).id
            : state.activeOrganiserId;

        return I.merge(state, {
          organisers: newOrganisers,
          activeOrganiserId: newActiveOrganiserId,
        });
      }

      return state;
    },

    [DATA_UPDATE_SUCCESS]: (state, { payload, meta }) => {
      const isOrganiserUpdate = _.eq(_.get(meta, 'entity'), 'organisers');

      if (isOrganiserUpdate) {
        return I.set(
          state,
          'organisers',
          _.get(state, 'organisers', []).map(org => {
            if (org.id === payload.result) {
              return {
                ...org,
                ...payload.rawResponse,
              };
            }
            return org;
          }),
        );
      }

      return state;
    },

    [DATA_CREATE_SUCCESS]: (state, { payload, meta }) => {
      const isOrganiserCreate = _.eq(_.get(meta, 'entity'), 'organisers');
      if (isOrganiserCreate) {
        const withUpdatedOrgs = I.set(state, 'organisers', [
          ...state.organisers,
          payload.rawResponse,
        ]);
        return I.set(
          withUpdatedOrgs,
          'organisersCount',
          state.organisersCount + 1,
        );
      }

      return state;
    },

    [DATA_DELETE_SUCCESS]: (state, { payload, meta }) => {
      const isOrganiserDelete = _.eq(_.get(meta, 'entity'), 'organisers');
      const deletedOrganiserId = _.toNumber(payload);
      if (isOrganiserDelete && deletedOrganiserId) {
        const withUpdatedOrgs = I.set(
          state,
          'organisers',
          state.organisers.filter(org => org.id !== deletedOrganiserId),
        );
        return I.set(
          withUpdatedOrgs,
          'organisersCount',
          state.organisersCount - 1,
        );
      }

      return state;
    },

    [ACTIVE_ORGANISER_ID_CHANGE]: (state, { payload }) =>
      I.set(state, 'activeOrganiserId', payload),

    [USER_LANGUAGES_CHANGE]: (
      state,
      { payload = [EvtConfig.intl.defaultLocale] },
    ) => I.set(state, 'languages', payload),

    [LOGOUT]: () => initialState,
  },
  initialState,
);
