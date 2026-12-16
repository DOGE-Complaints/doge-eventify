import React from 'react';
import Translate from 'containers/Translate';

const selectboxValues = {
  createdBy: {
    labelSelector: o => o.email,
    endpoint: 'users',
  },
  city: {
    labelSelector: o => o.title,
    endpoint: 'cities',
  },
  cityId: {
    labelSelector: o => o.title,
    endpoint: 'cities',
  },
  country: {
    labelSelector: o => o.title,
    endpoint: 'countries',
  },
  countryId: {
    labelSelector: o => o.title,
    endpoint: 'countries',
  },
  organiser: {
    labelSelector: o => (o.title ? <Translate value={o.title} /> : 'No title'),
    endpoint: 'organiserViews',
  },
  organiserId: {
    labelSelector: o => (o.title ? <Translate value={o.title} /> : 'No title'),
    endpoint: 'organiserViews',
  },
  users: {
    labelSelector: o => o.email,
    endpoint: 'users',
  },
  publishedBy: {
    labelSelector: o => o.email,
    endpoint: 'users',
  },
};

export { selectboxValues };
