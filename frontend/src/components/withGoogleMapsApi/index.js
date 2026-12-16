/**
 * WithGoogleMapApi
 */

import React from 'react';
import { connect } from 'react-redux';
import { getDisplayName } from 'recompose';

import { makeSelectLocale } from 'services/intl';
import googleMapsLoader from './googleMapsLoader';

const selectLocale = makeSelectLocale();

export { googleMapsLoader };

/* eslint-disable no-unused-vars, react/prop-types */
export default function withGoogleMapsApi(WrappedComponent) {
  class GoogleMapsApiConnect extends React.PureComponent {
    constructor(props, context) {
      super(props, context);

      this.state = { googleMaps: null };
      this.autocomplete = null;
      this.geocoder = null;
    }

    componentDidMount() {
      if (process.browser) {
        googleMapsLoader({
          language: this.props.userInterfaceLocale,
        }).then(this.bindApi);
      }
    }

    bindApi = googleMaps => {
      if (!googleMaps || !googleMaps.places) return;
      this.autocomplete = new googleMaps.places.AutocompleteService();
      this.geocoder = new googleMaps.Geocoder();
      this.setState({ googleMaps });
    };

    render() {
      const { userInterfaceLocale, ...props } = this.props;
      return (
        <WrappedComponent
          {...props}
          google={this.state.googleMaps}
          googleGeocoder={this.geocoder}
          googleAutocomplete={this.autocomplete}
        />
      );
    }
  }

  GoogleMapsApiConnect.displayName = `withGoogleMapsApi(${getDisplayName(
    WrappedComponent,
  )})`;
  GoogleMapsApiConnect.WrappedComponent = WrappedComponent;

  return connect(state => ({ userInterfaceLocale: selectLocale(state) }))(
    GoogleMapsApiConnect,
  );
}
