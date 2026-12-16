import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import JsonLd from 'core/components/JsonLd';
import { getTranslation } from 'containers/Translate';

export const getEventStructuredData = (event, translate) => {
  const {
    id,
    slug,
    title,
    description,
    coverMediaId,
    media,
    dateFrom,
    dateTo,
    ageFrom,
    ageTo,
    locations,
    instance,
  } = event;

  // url
  let url = `${EvtConfig.stage.origin}/events/${id}`;
  if (_.isString(slug) && _.size(slug) > 0) {
    url = `${url}-${slug}`;
  }

  // image
  const coverMedia = _.find(media, ['id', coverMediaId]);
  const coverDetailsSizes = _.get(coverMedia, 'links.details');
  const image =
    _.get(coverDetailsSizes, 'md') ||
    _.get(coverDetailsSizes, 'lg') ||
    _.get(coverMedia, 'url');

  // typicalAgeRange
  let typicalAgeRange;
  if (ageFrom && ageTo) {
    typicalAgeRange = `${ageFrom}-${ageTo}`;
  } else if (ageFrom) {
    typicalAgeRange = `${ageFrom}-`;
  } else if (ageTo) {
    typicalAgeRange = `-${ageTo}`;
  }

  // location
  let location;
  const instanceLocation = _.find(locations, [
    'id',
    _.get(instance, 'locationId'),
  ]);
  if (instanceLocation) {
    const placeTitle = _.get(instanceLocation, 'place.title');
    location = _.omitBy(
      {
        '@type': 'Place',
        name: placeTitle ? translate(placeTitle) : null,
        address: _.get(instanceLocation, 'address.address'),
      },
      _.isNil,
    );
  }

  let returnValue = {
    '@context': 'http://schema.org',
    '@type': 'Event',
    name: translate(title),
    description: translate(description),
    url,
    image,
    typicalAgeRange,
    startDate: _.get(instance, 'date') || dateFrom,
    endDate: dateTo,
    location,
  };

  return _.omitBy(returnValue, _.isNil);
};

function EventJsonLd({ event, interfaceLocale, userLanguages }) {
  const translate = value => {
    const finalUserLanguages = [
      interfaceLocale,
      ..._.without(userLanguages, interfaceLocale),
    ];

    return getTranslation(value, finalUserLanguages);
  };

  return <JsonLd data={getEventStructuredData(event, translate)} />;
}

EventJsonLd.propTypes = {
  event: PropTypes.object.isRequired,
  interfaceLocale: PropTypes.string.isRequired,

  userLanguages: PropTypes.array,
};

EventJsonLd.defaultProps = {
  userLanguages: [EvtConfig.intl.defaultLocale],
};

export default EventJsonLd;
