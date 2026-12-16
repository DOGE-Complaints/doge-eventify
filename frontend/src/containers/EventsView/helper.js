import _ from 'lodash';
import moment from 'moment';

export const buildFilterQueryCond = (field, operator, value) => {
  const escapedValue = _.toString(value).replace(
    /(\(|\)|:|\||,)/g,
    s => `\\${s}`,
  );
  return `${field}:${operator}:${escapedValue}`;
};

export const buildFilterQueryString = (
  formValues = {},
  { filterDemoProfiles } = { filterDemoProfiles: false },
) => {
  const showSpecificDates = _.get(formValues, 'showSpecificDates', false);
  const formValuesWithoutNull = _.omitBy(formValues, (val, key) =>
    _.some([
      _.isNil(val),
      _.isArray(val) && _.isEmpty(val),
      !showSpecificDates && key === 'specificDates',
    ]),
  );
  const filterQueryArr = Object.keys(formValuesWithoutNull).map(fieldName => {
    const value = formValues[fieldName];
    switch (fieldName) {
      case 'audience':
      case 'ageCategories':
      case 'adultPresence':
      case 'format':
      case 'formatId':
      case 'schedulingType':
      case 'dayPart':
      case 'weekDay':
      case 'locationId':
        return buildFilterQueryCond(fieldName, 'in', value.join(' '));
      case 'languages': {
        const prepared = value.map(o => (_.isObject(o) ? o.code : o));
        return `${buildFilterQueryCond(
          fieldName,
          'in',
          prepared.join(' '),
        )}|languages:=:[]`;
      }
      case 'tags':
        return buildFilterQueryCond(fieldName, 'in', value.join(' '));
      case 'placeId':
      case 'organiserId':
      case 'eventId':
        return buildFilterQueryCond(
          fieldName,
          'in',
          _.isArray(value) ? value.join(' ') : value,
        );
      case 'specificDates':
        return buildFilterQueryCond('calcDate', 'in', value.join(' '));
      case 'daysTime':
        return value.reduce((acc, val) => {
          const [row, col] = val.split(':').map(_.toNumber);
          const weekDayQuery = buildFilterQueryCond('weekDay', '=', row + 1);
          const dayPartQuery =
            col > 0 ? buildFilterQueryCond('dayPart', '=', col) : null;
          const query = dayPartQuery
            ? `(${weekDayQuery},${dayPartQuery})`
            : `${weekDayQuery}`;
          return acc ? `${acc}|${query}` : query;
        }, '');
      case 'mapBounds':
        return [
          buildFilterQueryCond('lat', '<=', value.nw.lat),
          buildFilterQueryCond('lat', '>=', value.se.lat),
          buildFilterQueryCond('lng', '<=', value.se.lng),
          buildFilterQueryCond('lng', '>=', value.nw.lng),
        ]
          .map(q => `(${q})`)
          .join(',');
      case 'events':
        return buildFilterQueryCond(
          'eventId',
          'in',
          _.isArray(value) ? value.join(' ') : value,
        );
      default:
        return null;
    }
  }, '');

  if (filterDemoProfiles) {
    filterQueryArr.push('demoLang:=:\\\\null');
  }

  return filterQueryArr
    .filter(q => !_.isNil(q))
    .map(q => `(${q})`)
    .join(',');
};

export const buildRequestParams = ({
  formValues,
  page = 1,
  limit = 12,
  filterDemoProfiles = true,
  ignoreStatus = false,
}) => {
  const showSpecificDates = _.get(formValues, 'showSpecificDates', false);
  const dateFrom = showSpecificDates
    ? null
    : _.get(formValues, 'dateFrom') || moment().format('YYYY-MM-DD');
  const dateTo = showSpecificDates ? null : _.get(formValues, 'dateTo', null);

  return _.omitBy(
    {
      dateFrom,
      dateTo,
      search: _.get(formValues, 'searchQuery', null),
      filter: buildFilterQueryString(formValues, { filterDemoProfiles }),
      page,
      limit,
      ignoreStatus: _.toNumber(ignoreStatus),
    },
    _.isNil,
  );
};
