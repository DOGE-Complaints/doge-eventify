import { CALL_API, getJSON } from 'redux-api-middleware';
import { normalize } from 'normalizr';
import _ from 'lodash';
import objectToQueryString from 'utils/objectToQueryString';
import { makeSelectLocale } from 'services/intl';

import {
  API_ROOT,
  DATA_CREATE_REQUEST,
  DATA_CREATE_SUCCESS,
  DATA_CREATE_FAILURE,
  DATA_LOAD_REQUEST,
  DATA_LOAD_SUCCESS,
  DATA_LOAD_FAILURE,
  DATA_UPDATE_REQUEST,
  DATA_UPDATE_SUCCESS,
  DATA_UPDATE_FAILURE,
  DATA_DELETE_REQUEST,
  DATA_DELETE_SUCCESS,
  DATA_DELETE_FAILURE,
} from './constants';
import { makeSelectActiveOrganiserId } from './user/selectors';
import { makeSelectToken } from './auth/selectors';

export const shallowCamelCase = data => {
  if (Array.isArray(data)) {
    return data.map(o => _.mapKeys(o, (v, k) => _.camelCase(k)));
  }
  return _.mapKeys(data, (v, k) => _.camelCase(k));
};

// Get token, locale, organiser, etc from state
const defaultHeadersSelectorParams = {
  withOrganiser: true,
  withToken: true,
  withContentLanguage: false,
  contentType: 'application/json',
};

export const tokenSelector = makeSelectToken();

export const organiserIdSelector = makeSelectActiveOrganiserId();

export const makeHeadersSelector = opts => state => {
  const params = Object.assign({}, defaultHeadersSelectorParams, opts);
  const locale = makeSelectLocale()(state);
  const headers = {
    'Content-Type': params.contentType,
    'Accept-Language': locale,
  };

  if (params.withToken) {
    headers.Authorization = tokenSelector(state) || params.token;
  }

  if (params.withOrganiser) {
    headers['X-Organiser-Id'] = organiserIdSelector(state);
  }

  if (params.withContentLanguage) {
    headers['Content-Language'] = locale;
  }

  return _.omitBy(headers, _.isNil);
};

// CRUD actions helper
export const createApiCrudActions = ({
  endpoint,
  entitySchema,
  loadById = false,
  loadByAlias = false,
  limitless = false,
  endpoints = {},
}) => {
  const listSchema = [entitySchema];
  const meta = { entity: entitySchema.key };

  const createAction = data => ({
    [CALL_API]: {
      method: 'POST',
      endpoint: _.get(endpoints, 'create') || `${API_ROOT}/${endpoint}`,
      headers: makeHeadersSelector(),
      body: JSON.stringify(data),
      types: [
        { type: DATA_CREATE_REQUEST, meta },
        {
          type: DATA_CREATE_SUCCESS,
          payload: (action, state, res) =>
            getJSON(res).then(json => ({
              ...normalize(shallowCamelCase(json), entitySchema),
              rawResponse: json,
            })),
          meta,
        },
        DATA_CREATE_FAILURE,
      ],
    },
  });

  const loadAction = params => {
    const mergedParams = {
      limit: limitless ? 0 : 250,
      ...params,
    };
    const query = Object.keys(mergedParams)
      .map(k => `${k}=${mergedParams[k]}`)
      .join('&');
    return {
      [CALL_API]: {
        method: 'GET',
        endpoint: `${API_ROOT}/${endpoint}?${query}`,
        headers: makeHeadersSelector(),
        types: [
          { type: DATA_LOAD_REQUEST, meta },
          {
            type: DATA_LOAD_SUCCESS,
            payload: (action, state, res) =>
              getJSON(res).then(json =>
                normalize(shallowCamelCase(json), listSchema),
              ),
            meta,
          },
          DATA_LOAD_FAILURE,
        ],
      },
    };
  };

  let loadByIdAction;
  if (loadById) {
    loadByIdAction = (id, params) => {
      let endpointUrl = `${API_ROOT}/${endpoint}/${id}`;
      if (params) {
        endpointUrl = `${endpointUrl}?${objectToQueryString(params)}`;
      }
      return {
        [CALL_API]: {
          method: 'GET',
          endpoint: endpointUrl,
          headers: makeHeadersSelector(),
          types: [
            { type: DATA_LOAD_REQUEST, meta },
            {
              type: DATA_LOAD_SUCCESS,
              payload: (action, state, res) =>
                getJSON(res).then(json => ({
                  ...normalize(shallowCamelCase(json), entitySchema),
                  rawResponse: json,
                })),
              meta,
            },
            DATA_LOAD_FAILURE,
          ],
        },
      };
    };
  }

  let loadByAliasAction;
  if (loadByAlias) {
    loadByAliasAction = alias => {
      let endpointUrl = `${API_ROOT}/${endpoint}/byAlias/${alias}`;
      return {
        [CALL_API]: {
          method: 'GET',
          endpoint: endpointUrl,
          headers: makeHeadersSelector(),
          types: [
            { type: DATA_LOAD_REQUEST, meta },
            {
              type: DATA_LOAD_SUCCESS,
              payload: (action, state, res) =>
                getJSON(res).then(json => ({
                  ...normalize(shallowCamelCase(json), entitySchema),
                  rawResponse: json,
                })),
              meta,
            },
            DATA_LOAD_FAILURE,
          ],
        },
      };
    };
  }

  const updateAction = (id, data) => ({
    [CALL_API]: {
      method: 'PATCH',
      endpoint: `${API_ROOT}/${endpoint}/${id}`,
      headers: makeHeadersSelector(),
      body: JSON.stringify(data),
      types: [
        { type: DATA_UPDATE_REQUEST, meta },
        {
          type: DATA_UPDATE_SUCCESS,
          payload: (action, state, res) =>
            getJSON(res).then(json => ({
              ...normalize(shallowCamelCase(json), entitySchema),
              rawResponse: json,
            })),
          meta,
        },
        DATA_UPDATE_FAILURE,
      ],
    },
  });

  const deleteAction = id => ({
    [CALL_API]: {
      method: 'DELETE',
      endpoint: `${API_ROOT}/${endpoint}/${id}`,
      headers: makeHeadersSelector(),
      types: [
        { type: DATA_DELETE_REQUEST, meta },
        {
          type: DATA_DELETE_SUCCESS,
          payload: () => id,
          meta,
        },
        DATA_DELETE_FAILURE,
      ],
    },
  });

  return {
    create: createAction,
    load: loadAction,
    loadById: loadByIdAction,
    loadByAlias: loadByAliasAction,
    update: updateAction,
    delete: deleteAction,
  };
};
