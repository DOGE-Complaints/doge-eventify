import { createSelector } from 'reselect';
import _ from 'lodash';

export const makeSelectGeolocation = () => state => state.geolocation;

export const makeSelectAccuracyRadius = () =>
  createSelector(makeSelectGeolocation(), geo =>
    _.get(geo, 'accuracyRadius', null),
  );

export const makeSelectCity = () =>
  createSelector(makeSelectGeolocation(), geo => _.get(geo, 'city', null));

export const makeSelectCityNames = () =>
  createSelector(makeSelectCity(), city => _.get(city, 'names', null));

export const makeSelectLatLng = () =>
  createSelector(makeSelectGeolocation(), geo => _.get(geo, 'latlng', null));

export const makeSelectLatLngAsObject = () =>
  createSelector(makeSelectLatLng(), latlng => {
    if (_.isArray(latlng) && _.size(latlng) === 2) {
      return { lat: latlng[0], lng: latlng[1] };
    }

    return null;
  });

export const makeSelectCountry = () =>
  createSelector(makeSelectGeolocation(), geo => _.get(geo, 'country', null));

export const makeSelectCountryCode = () =>
  createSelector(makeSelectCountry(), country => _.get(country, 'code', null));

export const makeSelectCountryName = () =>
  createSelector(makeSelectCountry(), country => _.get(country, 'name', null));

export const makeSelectCountryNameNative = () =>
  createSelector(makeSelectCountry(), country =>
    _.get(country, 'native', null),
  );

export const makeSelectCountryCurrency = () =>
  createSelector(makeSelectCountry(), country =>
    _.get(country, 'currency', null),
  );

export const makeSelectCountryLanguages = () =>
  createSelector(makeSelectCountry(), country =>
    _.get(country, 'languages', null),
  );
