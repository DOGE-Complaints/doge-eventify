import _ from 'lodash';
import moment from 'moment';

import { statusValues } from './constants';

const buildFilterQueryCond = (field, operator, value) => {
  const escapedValue = _.toString(value).replace(
    /(\(|\)|:|\||,)/g,
    s => `\\${s}`,
  );
  return `${field}:${operator}:${escapedValue}`;
};

const buildSelectboxQueryCond = (name, value) => {
  const ids = value.map(item => item.id);
  return buildFilterQueryCond(`${name}`, 'in', ids.join(' '));
};

const buildFilterQueryString = (formValues = {}) => {
  const formValuesWithoutNull = _.omitBy(
    formValues,
    v => _.isNil(v) || (_.isArray(v) && _.isEmpty(v)),
  );
  const filterQueryArr = Object.keys(formValuesWithoutNull).map(fieldName => {
    const value = formValues[fieldName];
    switch (fieldName) {
      case 'status': {
        const filterParams = value.map(
          statusName => statusValues[statusName].filter,
        );
        return [
          buildFilterQueryCond('status', 'in', filterParams[0].status), // not good!
          buildFilterQueryCond('published', '=', filterParams[0].published),
        ];
      }
      case 'specificDates':
        return buildFilterQueryCond(
          'createdAt',
          'in',
          value.map(d => moment(d).format('YYYY-MM-DD')).join(' '),
        );
      case 'dateFrom':
        return buildFilterQueryCond(
          'createdAt',
          '>',
          moment(value).format('YYYY-MM-DD'),
        );
      case 'dateTo':
        return buildFilterQueryCond(
          'createdAt',
          '<',
          moment(value).format('YYYY-MM-DD'),
        );
      case 'pbuslishedSpecificDates':
        return buildFilterQueryCond(
          'statusChangedAt',
          'in',
          value.map(d => moment(d).format('YYYY-MM-DD')).join(' '),
        );
      case 'publishedDateFrom':
        return buildFilterQueryCond(
          'statusChangedAt',
          '>',
          moment(value).format('YYYY-MM-DD'),
        );
      case 'publishedDateTo':
        return buildFilterQueryCond(
          'statusChangedAt',
          '<',
          moment(value).format('YYYY-MM-DD'),
        );
      case 'city':
        return buildSelectboxQueryCond('cities', value);
      case 'cityId':
        return buildSelectboxQueryCond('cityId', value);
      case 'country':
        return buildSelectboxQueryCond('countries', value);
      case 'countryId':
        return buildSelectboxQueryCond('countryId', value);
      case 'createdBy':
        return buildSelectboxQueryCond('createdBy', value);
      case 'organiser':
        return buildSelectboxQueryCond('organisers', value);
      case 'organiserId':
        return buildSelectboxQueryCond('organiserId', value);
      case 'users':
        return buildSelectboxQueryCond('users', value);
      case 'publishedBy':
        return buildSelectboxQueryCond('statusChanger', value);
      default:
        return null;
    }
  }, '');

  return filterQueryArr
    .filter(q => !_.isNil(q))
    .map(q => `(${q})`)
    .join(',');
};

export const buildRequestParams = ({ formValues, page = 1, order, limit }) =>
  _.omitBy(
    {
      search: _.get(formValues, 'searchQuery', null),
      filter: buildFilterQueryString(formValues),
      page,
      order,
      limit,
    },
    _.isNil,
  );
