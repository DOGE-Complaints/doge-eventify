/**
 * TicketSettings actions
 */

import axios from 'axios';
import { createAction } from 'redux-actions';
import { getFormValues } from 'redux-form';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import createReduxDuck from 'utils/reduxUtils';
import { makeSelectToken } from 'services/api/selectors';

import { buildRequestParams } from './utils';
import {
  makeSelectPaginatedTicketConfigs,
  makeSelectParams,
} from './selectors';

const CancelToken = axios.CancelToken;
const duck = createReduxDuck('TicketSettings');
const paramsSelector = makeSelectParams();
const paginatedTicketConfigsSelector = makeSelectPaginatedTicketConfigs();
const filterValuesSelector = getFormValues('ticketSettingsFilter');

const loadTicketConfigsTypes = duck.defineSignals('LOAD_TICKET_CONFIGS');
export const loadTicketConfigsRequest = createAction(
  loadTicketConfigsTypes.request,
);
export const loadTicketConfigsSuccess = createAction(
  loadTicketConfigsTypes.success,
);
export const loadTicketConfigsFailure = createAction(
  loadTicketConfigsTypes.failure,
);

export const changeCurrentPage = createAction(
  duck.defineType('CHANGE_CURRENT_PAGE'),
);

const client = token =>
  axios.create({
    baseURL: `${EvtConfig.stage.apiRootUrl}`,
    responseType: 'json',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token,
    },
  });

export function loadTicketConfigs(
  { page = 1, limit = 8, order = 'eventId' } = {},
) {
  return (dispatch, getState) => {
    const requestSource = CancelToken.source();
    const state = getState();
    const requestParams = buildRequestParams({
      formValues: filterValuesSelector(state),
      page,
      limit,
      order,
    });

    dispatch(
      loadTicketConfigsRequest({ params: requestParams, requestSource }),
    );

    const token = makeSelectToken()(state);

    return client(token)
      .get('/ticketConfigs', {
        params: requestParams,
        cancelToken: requestSource.token,
      })
      .then(resp => {
        return dispatch(loadTicketConfigsSuccess(resp));
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          dispatch(loadTicketConfigsFailure(`${err.code}: ${err.message}`));
        }
      });
  };
}

export function loadTicketConfigsByPage(page) {
  return (dispatch, getState) => {
    const state = getState();

    const paginatedTicketConfigs = paginatedTicketConfigsSelector(state);
    if (_.isArray(paginatedTicketConfigs[page])) {
      return dispatch(changeCurrentPage(page));
    }

    const params = paramsSelector(state);

    return dispatch(
      loadTicketConfigs({
        ...params,
        page,
      }),
    );
  };
}
