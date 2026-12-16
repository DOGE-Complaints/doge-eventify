import _ from 'lodash';
import moment from 'moment';

import { statusValues } from './components/constants';

const buildFilterQueryCond = (field, operator, value) => {
  const escapedValue = _.toString(value).replace(
    /(\(|\)|:|\||,)/g,
    s => `\\${s}`,
  );
  return `${field}:${operator}:${escapedValue}`;
};

const buildArrayQueryCond = (name, value) => {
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
      case 'event':
        return buildArrayQueryCond('eventId', value);
      case 'location':
        return buildArrayQueryCond('locationId', value);
      case 'specificDates':
        return buildFilterQueryCond(
          'date',
          'in',
          value.map(d => moment(d).format('YYYY-MM-DD')).join(' '),
        );
      case 'dateFrom':
        return buildFilterQueryCond(
          'date',
          '>',
          moment(value).format('YYYY-MM-DD'),
        );
      case 'dateTo':
        return buildFilterQueryCond(
          'date',
          '<',
          moment(value).format('YYYY-MM-DD'),
        );
      case 'organiser':
        return buildArrayQueryCond('organiserId', value);
      case 'status': {
        const statusValue = statusValues[value];
        return buildFilterQueryCond('enabled', '=', statusValue.filterValue);
      }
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
      filter: buildFilterQueryString(formValues),
      page,
      order,
      limit,
    },
    _.isNil,
  );
