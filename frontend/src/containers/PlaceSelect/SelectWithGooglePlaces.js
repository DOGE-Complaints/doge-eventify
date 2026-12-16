/**
 *
 * PlaceSelectWithGooglePlaces
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { compose } from 'recompose';
import { createSelector } from 'reselect';
import { geolocated, geoPropTypes } from 'react-geolocated';
import Immutable from 'seamless-immutable';
import { has, get } from 'lodash';
import uuid from 'uuid';

import { placeActions } from 'services/api/actions';
import { makeSelectPlaces } from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import withGoogleMapsApi from 'components/withGoogleMapsApi';
import Select from 'components/Select';

const propTypes = {
  loadPlaces: PropTypes.func.isRequired,
  className: PropTypes.string,
  searchIcon: PropTypes.bool,
  withoutGoogle: PropTypes.bool,
  ...geoPropTypes,
};

const defaultProps = {
  className: '',
  searchIcon: true,
  withoutGoogle: false,
};

export class PlaceSelect extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      userLocation: null,
      googleMapsApiReady: false,
    };

    if (!this.props.withoutGoogle) {
      if (this.props.google) {
        this.createGoogleServices(this.props.google);
      }

      if (this.props.coords && this.state.googleMapsApiReady) {
        this.createUserLocation(this.props.coords);
      }
    }
  }

  componentDidMount() {
    if (!this.props.places || !this.props.places.length)
      this.props.loadPlaces();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (!this.props.withoutGoogle) {
      const { googleMapsApiReady, userLocation } = this.state;

      if (!googleMapsApiReady && nextProps.google) {
        this.createGoogleServices(nextProps.google);
      }

      if (!userLocation && nextProps.coords && googleMapsApiReady) {
        this.createUserLocation(nextProps.coords);
      }
    }
  }

  onChange = value => {
    const { onChange } = this.props;
    if (value && value.isGooglePlace && !this.props.withoutGoogle) {
      this.getGooglePlaceInfo({ placeId: value.googlePlaceId }).then(resp => {
        const uuidVal = uuid();
        onChange({
          ...resp,
          uuid: uuidVal,
          key: uuidVal,
          label: resp.address.address,
        });
      });
    } else {
      onChange(value);
    }
  };

  getGooglePredictions = params =>
    new Promise((resolve, reject) => {
      this.autocompleteService.getPlacePredictions(
        params,
        (predictions, status) => {
          if (status === 'OK') {
            resolve(predictions);
          } else {
            reject(new Error('Google autocomplete service fail'));
          }
        },
      );
    });

  getGooglePlaceInfo = ({ placeId }) =>
    new Promise((resolve, reject) => {
      this.geocoder.geocode({ placeId }, (results, status) => {
        if (status === this.props.google.maps.GeocoderStatus.OK) {
          const gmaps = results[0];
          const location = gmaps.geometry.location;
          const lat = location.lat();
          const lng = location.lng();
          resolve({
            address: {
              address: gmaps.formatted_address,
              point: `(${lat},${lng})`,
            },
          });
        } else {
          reject(new Error('Google maps geocode status: ', status));
        }
      });
    });

  getOptions = input => {
    if (!this.state.googleMapsApiReady || !input) return Promise.resolve(null);

    const { userLocation } = this.state;
    const params = { input, types: ['establishment', 'geocode'] };
    if (userLocation) {
      params.location = userLocation;
      params.radius = 100000;
    }

    const matchedPlaces = this.props.placesOptions
      .filter(place => {
        const testProps = [place.address.address];
        if (has(place, ['title', 'en'])) {
          testProps.push(place.title.en);
        }
        return testProps
          .map(p => p.toLowerCase())
          .some(p => p.includes(input.toLowerCase()));
      })
      .map(place => {
        const label =
          get(place, ['title', 'en']) ||
          get(place, ['title', 'ru']) ||
          get(place, ['title', 'address', 'address']);
        const uuidVal = uuid();
        return {
          address: place.address,
          uuid: uuidVal,
          key: uuidVal,
          label,
          placeId: place.id,
          passFilter: true,
        };
      });

    return this.getGooglePredictions(params).then(predictions => {
      const options = predictions.map(prediction => {
        const uuidVal = uuid();
        return {
          label: prediction.description,
          uuid: uuidVal,
          key: uuidVal,
          passFilter: true,
          isGooglePlace: true,
          googlePlaceId: prediction.place_id,
        };
      });

      return {
        options: [...matchedPlaces, ...options],
      };
    });
  };

  createGoogleServices(google) {
    this.autocompleteService = new google.maps.places.AutocompleteService();
    this.geocoder = new google.maps.Geocoder();
    this.setState({ googleMapsApiReady: true });
  }

  createUserLocation({ latitude, longitude }) {
    this.setState({
      userLocation: new this.props.google.maps.LatLng(latitude, longitude),
    });
  }

  render() {
    const selectProps = {
      placeholder: this.props.placeholder,
      value: this.props.value,
      name: this.props.name,
      async: true,
      searchable: true,
      searchIcon: this.props.searchIcon,
      highlight: false,
      valueKey: 'key',
      loadOptions: this.getOptions,
      onChange: this.onChange,
      clearable: true,
      className: this.props.className,
      disabled: this.props.disabled,
    };

    return <Select {...selectProps} />;
  }
}

PlaceSelect.propTypes = propTypes;
PlaceSelect.defaultProps = defaultProps;

const optionsSelector = createSelector(
  makeSelectPlaces(),
  makeSelectLocale(),
  (places, locale) =>
    Object.keys(places).map(key => {
      const place = Immutable.from(places[key]);
      const title = place.title;
      const translateLang = has(title, locale) ? locale : Object.keys(title)[0];
      return {
        ...place,
        key: place.id,
        label: title[translateLang],
      };
    }),
);

function mapStateToProps(state) {
  return {
    places: makeSelectPlaces()(state),
    placesOptions: optionsSelector(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    dispatch,
    loadPlaces: () => dispatch(placeActions.load()),
  };
}

const enhance = compose(
  withGoogleMapsApi,
  geolocated(),
  connect(mapStateToProps, mapDispatchToProps),
);

export default enhance(PlaceSelect);
