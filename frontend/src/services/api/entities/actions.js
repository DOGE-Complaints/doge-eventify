/**
 * Api actions
 */

import { CALL_API, getJSON } from 'redux-api-middleware';
import { normalize } from 'normalizr';
import { replace } from 'core/router';
import _ from 'lodash';

import {
  API_ROOT,
  API_REQUEST,
  API_SUCCESS,
  API_FAILURE,
  DATA_CREATE_REQUEST,
  DATA_CREATE_SUCCESS,
  DATA_CREATE_FAILURE,
  DATA_LOAD_REQUEST,
  DATA_LOAD_SUCCESS,
  DATA_LOAD_FAILURE,
  DATA_UPDATE_REQUEST,
  DATA_UPDATE_SUCCESS,
  DATA_UPDATE_FAILURE,
} from '../constants';
import {
  tagSchema,
  holidayBreakSchema,
  contactSchema,
  paymentOptionSchema,
  organiserSchema,
  placeSchema,
  addressSchema,
  urlSchema,
  videoUrlSchema,
  priceCategorySchema,
  eventSchema,
  mediaSchema,
  citySchema,
  afficheSchema,
  ticketConfigSchema,
} from '../schemas';
import {
  makeHeadersSelector,
  createApiCrudActions,
  organiserIdSelector,
} from '../helpers';

const statusChangeActions = [
  'publish',
  'unpublish',
  'approve',
  'disapprove',
  'approveAndPublish',
  'toReview',
  'withdrawReview',
];

// Tags
export const tagActions = createApiCrudActions({
  endpoint: 'tags',
  entitySchema: tagSchema,
  limitless: true,
});

tagActions.publish = ({ id }) => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/tags/${id}/publish`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

tagActions.publishAndSetParent = ({ id, parentId }) => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/tags/${id}/publishSetParent/${parentId}`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

tagActions.unpublish = ({ id }) => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/tags/${id}/unpublish`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

tagActions.unpublishAndSetParent = ({ id, parentId }) => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/tags/${id}/unpublishSetParent/${parentId}`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// tags as tree
export const loadTagsTree = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/tags/asTree`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({ entities: { tagsTree: json } })),
        meta: { entity: 'tagsTree' },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// tags as tree with unpublished
export const loadAllTagsTree = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/tags/allAsTree`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...json,
            entities: {
              tagsTree: _.concat(
                _.get(json, 'published', []),
                _.get(json, 'unpublished', []),
              ),
            },
          })),
        meta: { entity: 'tagsTree' },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

export const deleteTags = ids => ({
  [CALL_API]: {
    method: 'DELETE',
    endpoint: `${API_ROOT}/tags`,
    headers: makeHeadersSelector(),
    body: JSON.stringify({ ids }),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Images
export const uploadImages = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: state =>
      `${API_ROOT}/organisers/${organiserIdSelector(state)}/media`,
    headers: makeHeadersSelector({ withOrganiser: false, contentType: null }),
    body: data,
    types: [
      DATA_CREATE_REQUEST,
      {
        type: DATA_CREATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => normalize(json, [mediaSchema])),
        meta: { entity: mediaSchema.key },
      },
      DATA_CREATE_FAILURE,
    ],
  },
});

// Crop event images
export const cropOrganiserImages = ({ id, crop }) => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: state =>
      `${API_ROOT}/organisers/${organiserIdSelector(state)}/media/${
        id
      }/manipulate`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    body: JSON.stringify(crop),
    types: [
      DATA_UPDATE_REQUEST,
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => normalize(json, mediaSchema)),
        meta: { entity: mediaSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

// Holiday breaks
export const holidayBreakActions = createApiCrudActions({
  endpoint: 'holidayBreaks',
  entitySchema: holidayBreakSchema,
});

// Contacts
export const contactActions = createApiCrudActions({
  endpoint: 'contacts',
  entitySchema: contactSchema,
});

// Payment options
export const paymentOptionActions = createApiCrudActions({
  endpoint: 'paymentOptions',
  entitySchema: paymentOptionSchema,
});

// Organisers
export const organiserActions = createApiCrudActions({
  endpoint: 'organisers',
  entitySchema: organiserSchema,
  loadById: true,
});

organiserActions.loadOrganiserLocations = organiserId => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/organisers/${organiserId}/locations`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_UPDATE_REQUEST, meta: { entity: organiserSchema.key } },
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(
              {
                id: organiserId,
                locations: json,
              },
              organiserSchema,
            ),
            rawResponse: json,
          })),
        meta: { entity: organiserSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

organiserActions.follow = organiserId => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: `${API_ROOT}/organisers/${organiserId}/follow`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_UPDATE_REQUEST, meta: { entity: organiserSchema.key } },
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, organiserSchema),
            rawResponse: json,
          })),
        meta: { entity: organiserSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

organiserActions.unfollow = organiserId => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: `${API_ROOT}/organisers/${organiserId}/unfollow`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_UPDATE_REQUEST, meta: { entity: organiserSchema.key } },
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, organiserSchema),
            rawResponse: json,
          })),
        meta: { entity: organiserSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

organiserActions.loadEntities = organiserId => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/organisers/${organiserId}/entities`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_LOAD_REQUEST, meta: { entity: organiserSchema.key } },
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, organiserSchema),
            rawResponse: json,
          })),
        meta: { entity: organiserSchema.key },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

organiserActions.hasEvents = organiserId => {
  const queryParams = [
    'limit=1',
    'showPastEvents=0',
    'fields=id',
    'filter=published:=:1,status:=:APPROVED',
  ].join('&');

  return {
    [CALL_API]: {
      method: 'GET',
      endpoint: `${API_ROOT}/organisers/${organiserId}/events?${queryParams}`,
      headers: makeHeadersSelector(),
      types: [
        DATA_LOAD_REQUEST,
        {
          type: DATA_LOAD_SUCCESS,
          payload: (action, state, resp) =>
            getJSON(resp).then(json => {
              return _.isArray(json) && !_.isEmpty(json);
            }),
        },
        DATA_LOAD_FAILURE,
      ],
    },
  };
};

organiserActions.loadByAlias = alias => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/organisers/byAlias/${alias}`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_LOAD_REQUEST, meta: { entity: organiserSchema.key } },
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, organiserSchema),
            rawResponse: json,
          })),
        meta: { entity: organiserSchema.key },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

organiserActions.rate = (organiserId, vote) => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: `${API_ROOT}/organisers/${organiserId}/vote/${vote}`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_UPDATE_REQUEST, meta: { entity: organiserSchema.key } },
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, organiserSchema),
            rawResponse: json,
          })),
        meta: { entity: organiserSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

organiserActions.loadEventsCount = organiserId => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/organisers/${organiserId}/events/count`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Embedded calendar
organiserActions.createEmbeddedCalendar = organiserId => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/organisers/${organiserId}/calendar`,
    headers: makeHeadersSelector(),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

organiserActions.readEmbeddedCalendar = organiserId => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/organisers/${organiserId}/calendar`,
    headers: makeHeadersSelector(),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

organiserActions.deleteEmbeddedCalendar = organiserId => ({
  [CALL_API]: {
    method: 'DELETE',
    endpoint: `${API_ROOT}/organisers/${organiserId}/calendar`,
    headers: makeHeadersSelector(),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

organiserActions.enableEmbeddedCalendar = organiserId => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/organisers/${organiserId}/calendar/enable`,
    headers: makeHeadersSelector(),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

organiserActions.disableEmbeddedCalendar = organiserId => ({
  [CALL_API]: {
    method: 'PATCH',
    endpoint: `${API_ROOT}/organisers/${organiserId}/calendar/disable`,
    headers: makeHeadersSelector(),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

organiserActions.emailToSubscribers = ({ organiserId, data }) => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/organisers/${organiserId}/mail`,
    headers: makeHeadersSelector({
      withContentLanguage: true,
      withOrganiser: true,
      withToken: true,
    }),
    body: JSON.stringify(data),
    types: [{ type: API_REQUEST }, { type: API_SUCCESS }, API_FAILURE],
  },
});

statusChangeActions.forEach(actionName => {
  organiserActions[actionName] = (eventId, data) => ({
    [CALL_API]: {
      method: 'PATCH',
      endpoint: `${API_ROOT}/organisers/${eventId}/${actionName}`,
      headers: makeHeadersSelector(),
      body: data ? JSON.stringify(data) : undefined,
      types: [
        { type: DATA_UPDATE_REQUEST, meta: { entity: organiserSchema.key } },
        {
          type: DATA_UPDATE_SUCCESS,
          payload: (action, state, resp) =>
            getJSON(resp).then(json => ({
              ...normalize(json, organiserSchema),
              rawResponse: json,
            })),
          meta: { entity: organiserSchema.key },
        },
        DATA_UPDATE_FAILURE,
      ],
    },
  });
});

export const organiserAliasCheck = alias => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/organisers/checkAlias`,
    headers: makeHeadersSelector(),
    body: JSON.stringify({ alias }),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Places
export const placeActions = createApiCrudActions({
  endpoint: 'places',
  entitySchema: placeSchema,
  loadById: true,
});

placeActions.attachAddress = ({ placeId, addressId }) => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: `${API_ROOT}/places/${placeId}/address/${addressId}`,
    headers: makeHeadersSelector(),
    types: [
      DATA_UPDATE_REQUEST,
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, res) =>
          getJSON(res).then(json => ({
            ...normalize(json, placeSchema),
            rawResponse: json,
          })),
        meta: { entity: placeSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

placeActions.loadAddress = placeId => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/places/${placeId}/address`,
    headers: makeHeadersSelector(),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, res) =>
          getJSON(res).then(json => ({
            ...normalize(json, addressSchema),
            rawResponse: json,
          })),
        meta: { entity: addressSchema.key },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

placeActions.loadByMapSquare = ({ nw, se }) => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/places?square=${nw.lat},${nw.lng} ${se.lat},${
      se.lng
    }`,
    headers: makeHeadersSelector(),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, res) =>
          getJSON(res).then(json => ({
            ...normalize(json, [placeSchema]),
            rawResponse: json,
          })),
        meta: { entity: placeSchema.key },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// Addresses
export const addressActions = createApiCrudActions({
  endpoint: 'addresses',
  entitySchema: addressSchema,
  loadById: true,
});

// Put google address
addressActions.putGoogleAddress = (googlePlaceId, data) => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: `${API_ROOT}/addresses/${googlePlaceId}`,
    headers: makeHeadersSelector(),
    body: JSON.stringify(data),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, res) =>
          getJSON(res).then(json => ({
            ...normalize(json, addressSchema),
            rawResponse: json,
          })),
        meta: { entity: addressSchema.key },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// Urls
export const urlActions = createApiCrudActions({
  endpoint: 'urls',
  entitySchema: urlSchema,
});

// Video urls
export const videoUrlsActions = createApiCrudActions({
  endpoint: 'videoUrls',
  entitySchema: videoUrlSchema,
});

// Price categories
export const priceCategoryActions = createApiCrudActions({
  endpoint: 'priceCategories',
  entitySchema: priceCategorySchema,
});

// Events
export const eventActions = createApiCrudActions({
  endpoint: 'events',
  entitySchema: eventSchema,
  loadById: true,
});

statusChangeActions.forEach(actionName => {
  eventActions[actionName] = (eventId, data) => ({
    [CALL_API]: {
      method: 'PATCH',
      endpoint: `${API_ROOT}/events/${eventId}/${actionName}`,
      headers: makeHeadersSelector(),
      body: data ? JSON.stringify(data) : undefined,
      types: [
        { type: DATA_UPDATE_REQUEST, meta: { entity: eventSchema.key } },
        {
          type: DATA_UPDATE_SUCCESS,
          payload: (action, state, resp) =>
            getJSON(resp).then(json => ({
              ...normalize(json, eventSchema),
              rawResponse: json,
            })),
          meta: { entity: eventSchema.key },
        },
        DATA_UPDATE_FAILURE,
      ],
    },
  });
});

eventActions.createAndRedirectToEdit = (
  data,
  showPreview = false,
) => dispatch =>
  dispatch(eventActions.create(data)).then(resp => {
    const { payload } = resp;
    const { rawResponse, error, message } = payload;

    if (error) {
      return Promise.reject(message);
    }

    const option = showPreview ? '?showPreview=true' : '';
    dispatch(replace(`/edit-event/${rawResponse.id}${option}`));
    return resp;
  });

const eventUpdatesBranch = resp => {
  const { payload } = resp;
  const { error, message } = payload;

  if (error) {
    return Promise.reject(message);
  }

  return resp;
};
eventActions.updateAndSendToReview = (id, data) => dispatch =>
  dispatch(eventActions.update(id, data))
    .then(eventUpdatesBranch)
    .then(resp => {
      const { payload } = resp;
      const { rawResponse } = payload;

      if (!rawResponse.published) {
        return dispatch(eventActions.publish(rawResponse.id));
      }

      return resp;
    })
    .then(eventUpdatesBranch)
    .then(resp => dispatch(eventActions.toReview(resp.payload.rawResponse.id)));

eventActions.createAndSendToReview = data => dispatch =>
  dispatch(eventActions.create(data))
    .then(eventUpdatesBranch)
    .then(resp => {
      const { payload } = resp;
      const { rawResponse } = payload;

      if (!rawResponse.published) {
        return dispatch(eventActions.publish(rawResponse.id));
      }

      return resp;
    })
    .then(eventUpdatesBranch)
    .then(resp => dispatch(eventActions.toReview(resp.payload.rawResponse.id)));

eventActions.createAndPublishAndRedirectToEdit = data => dispatch =>
  dispatch(eventActions.create(data))
    .then(({ payload }) => {
      const { rawResponse, error, message } = payload;

      if (error) {
        return Promise.reject(message);
      }

      return rawResponse;
    })
    .then(resp => dispatch(eventActions.publish(resp.id)))
    .then(({ payload }) => {
      dispatch(replace(`/edit-event/${payload.rawResponse.id}`));
      return payload;
    });

eventActions.createSendToReviewAndRedirectToEdit = data => dispatch =>
  dispatch(eventActions.create(data))
    .then(({ payload }) => {
      const { rawResponse, error, message } = payload;

      if (error) {
        return Promise.reject(message);
      }

      return rawResponse;
    })
    .then(resp => dispatch(eventActions.toReview(resp.id)))
    .then(({ payload }) => {
      dispatch(replace(`/edit-event/${payload.rawResponse.id}`));
      return payload;
    });

eventActions.createSendToReviewAndRedirectUserEvents = data => dispatch =>
  dispatch(eventActions.create(data))
    .then(({ payload }) => {
      const { rawResponse, error, message } = payload;

      if (error) {
        return Promise.reject(message);
      }

      return rawResponse;
    })
    .then(resp => dispatch(eventActions.toReview(resp.id)))
    .then(({ payload }) => {
      dispatch(replace(`/my-events/${payload.rawResponse.organiserId}`));
      return payload;
    });

eventActions.updateAndPublish = (id, data) => dispatch =>
  dispatch(eventActions.update(id, data))
    .then(({ payload }) => {
      const { rawResponse, error, message } = payload;

      if (error) {
        return Promise.reject(message);
      }

      return rawResponse;
    })
    .then(resp => dispatch(eventActions.publish(resp.id)));

eventActions.unpublishAndDisapprove = id => dispatch =>
  dispatch(eventActions.unpublish(id))
    .then(({ payload }) => {
      const { rawResponse, error, message } = payload;

      if (error) {
        return Promise.reject(message);
      }

      return rawResponse;
    })
    .then(resp => dispatch(eventActions.disapprove(resp.id)));

eventActions.rate = (eventId, vote) => ({
  [CALL_API]: {
    method: 'PUT',
    endpoint: `${API_ROOT}/events/${eventId}/vote/${vote}`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_UPDATE_REQUEST, meta: { entity: eventSchema.key } },
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, eventSchema),
            rawResponse: json,
          })),
        meta: { entity: eventSchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

eventActions.duplicate = eventId => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/events/${eventId}/clone`,
    headers: makeHeadersSelector(),
    types: [
      DATA_CREATE_REQUEST,
      {
        type: DATA_CREATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, eventSchema),
            rawResponse: json,
          })),
        meta: { entity: eventSchema.key },
      },
      DATA_CREATE_FAILURE,
    ],
  },
});

eventActions.searchAutosuggest = (input, { filter }) => {
  let endpoint = `${API_ROOT}/events/suggest/${input}`;
  if (_.isString(filter) && filter.length) {
    endpoint = `${endpoint}?filter=${filter}`;
  }

  return {
    [CALL_API]: {
      method: 'GET',
      endpoint,
      headers: makeHeadersSelector(),
      types: [
        API_REQUEST,
        {
          type: API_SUCCESS,
          payload: (action, state, resp) => getJSON(resp),
        },
        API_FAILURE,
      ],
    },
  };
};

// Get nearest instance
export const getNearestInstance = eventId => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/events/${eventId}/nearest`,
    headers: makeHeadersSelector(),
    types: [
      { type: DATA_LOAD_REQUEST, meta: { entity: eventSchema.key } },
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, res) =>
          getJSON(res).then(json => ({
            ...normalize(json, eventSchema),
            rawResponse: json,
          })),
        meta: { entity: eventSchema.key },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// Events by filter
export const eventsByFilterActions = createApiCrudActions({
  endpoint: 'eventsView',
  entitySchema: eventSchema,
  loadById: true,
});

// Add city
export const addNewCity = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/mail/newCity`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Petersburg
export const emailSubscribePetersburg = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/mail/spb`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Load available cities
export const loadAvailableCities = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/cities?limit=0`,
    headers: {
      'Content-Type': 'application/json',
    },
    types: [
      { type: DATA_UPDATE_REQUEST, meta: { entity: citySchema.key } },
      {
        type: DATA_UPDATE_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({
            ...normalize(json, [citySchema]),
            rawResponse: json,
          })),
        meta: { entity: citySchema.key },
      },
      DATA_UPDATE_FAILURE,
    ],
  },
});

// Get events available languages
export const getEventsAvailableLanguages = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/events/availableLanguages`,
    headers: makeHeadersSelector({
      withOrganiser: false,
      withToken: false,
    }),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Formats
export const loadFormats = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/formats?limit=0`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({ entities: { formats: json } })),
        meta: { entity: 'formats' },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// formats as tree
export const loadFormatsTree = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/formats/asTree?limit=0`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({ entities: { formatsTree: json } })),
        meta: { entity: 'formatsTree' },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// Price Plans
export const loadPricePlans = () => ({
  [CALL_API]: {
    method: 'GET',
    endpoint: `${API_ROOT}/plans?limit=0`,
    headers: makeHeadersSelector({ withOrganiser: false }),
    types: [
      DATA_LOAD_REQUEST,
      {
        type: DATA_LOAD_SUCCESS,
        payload: (action, state, resp) =>
          getJSON(resp).then(json => ({ entities: { pricePlans: json } })),
        meta: { entity: 'pricePlans' },
      },
      DATA_LOAD_FAILURE,
    ],
  },
});

// Calendar payment
export const getCalendarPaymentUrl = (planId, calendarId) => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/payments/mollie/${planId}/${calendarId}`,
    headers: makeHeadersSelector(),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});

// Affiche
export const afficheActions = createApiCrudActions({
  endpoint: 'affiches',
  entitySchema: afficheSchema,
  loadById: true,
  loadByAlias: true,
  limitless: true,
});

// Ticket configs
export const ticketConfigActions = createApiCrudActions({
  endpoint: 'ticketConfigs',
  entitySchema: ticketConfigSchema,
  loadById: true,
});

ticketConfigActions.generate = data => ({
  [CALL_API]: {
    method: 'POST',
    endpoint: `${API_ROOT}/ticketConfigs/generate`,
    headers: makeHeadersSelector({
      withToken: true,
    }),
    body: JSON.stringify(data),
    types: [
      API_REQUEST,
      {
        type: API_SUCCESS,
        payload: (action, state, resp) => getJSON(resp),
      },
      API_FAILURE,
    ],
  },
});
