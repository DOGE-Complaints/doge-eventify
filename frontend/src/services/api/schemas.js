/**
 *
 * Api schemas
 */

import { schema } from 'normalizr';
import moment from 'moment';
import _ from 'lodash';

export const userSchema = new schema.Entity('user');

export const tagSchema = new schema.Entity('tags');

export const mediaSchema = new schema.Entity('media');

export const holidayBreakSchema = new schema.Entity(
  'holidayBreaks',
  {},
  {
    processStrategy: entity => {
      const now = moment();
      const fromParsed = moment(entity.fromDate, 'YYYY-MM-DD').year(now.year());
      if (fromParsed.isBefore(now)) {
        fromParsed.year(now.year() + 1);
      }
      const toParsed = moment(entity.toDate, 'YYYY-MM-DD').year(now.year());
      if (toParsed.isBefore(now)) {
        toParsed.year(now.year() + 1);
      }
      return {
        ...entity,
        dates: {
          from: fromParsed.toDate(),
          to: toParsed.toDate(),
        },
      };
    },
  },
);

export const contactSchema = new schema.Entity(
  'contacts',
  {},
  {
    processStrategy: entity => ({
      label:
        _.get(entity, 'title') ||
        _.get(entity, 'phones.0') ||
        _.get(entity, 'emails.0'),
      ...entity,
    }),
  },
);

export const paymentOptionSchema = new schema.Entity('paymentOptions');

export const citySchema = new schema.Entity(
  'cities',
  {},
  {
    processStrategy: entity => {
      const latlng = {};
      const zoom = entity.zoom || 10;
      const point = _.trim(_.get(entity, 'point', ''), ['(', ')']);
      const pointLatLngArr = _.split(point, ',');

      if (pointLatLngArr.length === 2) {
        latlng.lat = parseFloat(pointLatLngArr[0]);
        latlng.lng = parseFloat(pointLatLngArr[1]);
      }
      return {
        ...latlng,
        ...entity,
        zoom,
      };
    },
  },
);

export const addressSchema = new schema.Entity('addresses');
export const placeSchema = new schema.Entity('places', {
  address: addressSchema,
});

export const locationSchema = new schema.Entity('locations', {
  address: addressSchema,
  place: placeSchema,
  paymentOptions: [paymentOptionSchema],
});

export const urlSchema = new schema.Entity('urls');
export const videoUrlSchema = new schema.Entity('videoUrls');

export const priceCategorySchema = new schema.Entity('priceCategories');

export const eventSchema = new schema.Entity('events', {
  media: [mediaSchema],
  tags: [tagSchema],
  urls: [urlSchema],
  contacts: [contactSchema],
  places: [placeSchema],
  holidayBreaks: [holidayBreakSchema],
  locations: [
    {
      address: addressSchema,
      place: placeSchema,
      paymentOptions: [paymentOptionSchema],
    },
  ],
});

export const organiserSchema = new schema.Entity('organisers', {
  images: [mediaSchema],
  tags: [tagSchema],
  urls: [urlSchema],
  contacts: [contactSchema],
  priceCategories: [priceCategorySchema],
  paymentOptions: [paymentOptionSchema],
  places: [placeSchema],
  holidayBreaks: [holidayBreakSchema],
  videoUrls: [videoUrlSchema],
  locations: [
    {
      address: addressSchema,
      place: placeSchema,
      paymentOptions: [paymentOptionSchema],
    },
  ],
  events: [eventSchema],
});

const afficheDefaultSearchConfig = {
  showMap: true,
  showTags: true,
  showCities: true,
  showPlaces: true,
  showFormats: true,
  showWeekDays: true,
  showLanguages: true,
  showDatePeriod: true,
  showOrganisers: true,
  showAdultPresence: true,
  showAgeCategories: true,
  showVerticalFilters: true,
  showEventCardLocation: false,
  showHorizontalFilters: true,
  showOrganiserTitleInCards: false,
  showOrganiserMenu: true,
  showLanguagesSelector: true,
};
export const afficheSchema = new schema.Entity(
  'affiches',
  {},
  {
    processStrategy: entity => {
      const searchConfig =
        _.get(entity, 'searchConfig', null) || afficheDefaultSearchConfig;

      _.forEach(_.keys(afficheDefaultSearchConfig), key => {
        if (_.isNil(searchConfig[key])) {
          searchConfig[key] = afficheDefaultSearchConfig[key];
        }
      });

      return {
        ...entity,
        searchConfig,
      };
    },
  },
);

export const ticketConfigSchema = new schema.Entity('ticketConfigs');
