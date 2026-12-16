import axios from 'axios';
import _, { omitBy, isNil } from 'lodash';
import moment from 'moment';

import EvtConfig from 'core/evt-config';
import { buildFilterQueryString } from 'containers/EventsView/helper';

const CancelToken = axios.CancelToken;

export const loadInstances = ({
  dateFrom,
  dateTo,
  filter,
  search,
  order,
  limit = 0,
  ignoreStatus = 0,
}) => {
  const params = omitBy(
    {
      order,
      filter,
      dateFrom,
      dateTo,
      search,
      limit,
      ignoreStatus,
    },
    isNil,
  );
  const headers = {
    'Content-Type': 'application/json',
  };
  const source = CancelToken.source();
  return axios.get(`${EvtConfig.stage.apiRootUrl}/eventInstanceViews`, {
    headers,
    params,
    cancelToken: source.token,
  });
};

export const buildRequestParams = ({
  filterValues,
  page = 1,
  ignoreStatus = false,
}) => {
  const dateFrom = _.get(filterValues, 'dateFrom', null);
  const dateTo = _.get(filterValues, 'dateTo', null);

  return _.omitBy(
    {
      dateFrom: dateFrom
        ? moment(dateFrom).format('YYYY-MM-DD')
        : moment()
            .startOf('month')
            .format('YYYY-MM-DD'),
      dateTo: dateTo ? moment(dateTo).format('YYYY-MM-DD') : null,
      search: _.get(filterValues, 'searchQuery', null),
      filter: buildFilterQueryString(filterValues),
      page,
      ignoreStatus: _.toNumber(ignoreStatus),
    },
    _.isNil,
  );
};

export const buildRequestAndLoadInstances = ({
  filterValues,
  organiserId,
  ignoreStatus = false,
}) => {
  const requestParams = buildRequestParams({
    filterValues: {
      ...filterValues,
      organiserId,
    },
    ignoreStatus,
  });
  return loadInstances(requestParams);
};
