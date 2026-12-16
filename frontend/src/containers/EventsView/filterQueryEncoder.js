import qs from 'qs';
import _ from 'lodash';

const delimiter = ';';
const arrayDelimiter = ',';
const arrayFields = [
  'specificDates',
  'languages',
  'daysTime',
  'ageCategories',
  'adultPresence',
  'formatId',
  'tags',
];

const stringify = obj => {
  let finalValues = { ...obj };

  finalValues = _.mapValues(finalValues, (val, key) => {
    if (arrayFields.includes(key) && _.isArray(val)) {
      return _.join(val, arrayDelimiter);
    } else if (key === 'mapBounds') {
      // nw and se values are sufficient
      const { nw, se } = val;
      return `${nw.lat},${nw.lng},${se.lat},${se.lng}`;
    }

    return val;
  });

  return qs.stringify(finalValues, {
    delimiter,
  });
};

const parse = str => {
  if (_.isEmpty(str)) return {};

  const parsed = qs.parse(str, { delimiter });

  return _.mapValues(parsed, (val, key) => {
    if (arrayFields.includes(key)) {
      const arr = _.split(val, arrayDelimiter).filter(_.size);
      if (key === 'tags' || key === 'formatId') {
        return _.map(arr, _.toNumber);
      }
      return arr;
    } else if (key === 'mapBounds') {
      const [nwLat, nwLng, seLat, seLng] = _.split(val, ',');
      const nw = { lat: _.toNumber(nwLat), lng: _.toNumber(nwLng) };
      const se = { lat: _.toNumber(seLat), lng: _.toNumber(seLng) };
      return {
        nw,
        se,
        ne: {
          lat: nw.lat,
          lng: se.lng,
        },
        sw: {
          lat: se.lat,
          lng: nw.lng,
        },
      };
    } else if (key === 'cityId' || key === 'placeId') {
      return _.toNumber(val);
    }

    return val;
  });
};

export default {
  stringify,
  parse,
};
