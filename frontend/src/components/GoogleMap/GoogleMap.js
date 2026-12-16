/**
 * GoogleMap
 */

import PropTypes from 'prop-types';

import React from 'react';
import { every } from 'lodash';
import { compose } from 'recompose';
import { geolocated, geoPropTypes } from 'react-geolocated';
import GoogleMapReact from 'google-map-react';
import { connect } from 'react-redux';

import EvtConfig from 'core/evt-config';
import { makeSelectLocale } from 'services/intl';
import { makeSelectUserLatLngAsObject } from 'services/geolocation';
import './styles.scss';

class GoogleMap extends React.Component {
  constructor(props) {
    super(props);

    const { geoipCoords } = props;
    this.defaultCenter = geoipCoords || [45, 45];
    this.defaultZoom = geoipCoords ? 12 : 0;
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (!nextProps.autosetCenterToUserGeolocation) return;

    const userGeolocationAvailable = every([
      nextProps.isGeolocationAvailable,
      nextProps.isGeolocationEnabled,
      nextProps.coords,
      !this.props.coords,
    ]);

    if (userGeolocationAvailable) {
      this.setState({
        center: {
          lat: nextProps.coords.latitude,
          lng: nextProps.coords.longitude,
        },
        zoom: 15,
      });
    }
  }

  render() {
    const {
      center,
      zoom,
      children,
      height,
      google,
      options,
      refContainer,
      interfaceLocale,
      ...restProps
    } = this.props;
    const mapProps = {
      defaultCenter: this.defaultCenter,
      defaultZoom: this.defaultZoom,
      center,
      zoom,
      children,
      options,
      ...restProps,
      bootstrapURLKeys: {
        key: EvtConfig.google.apiKey,
        language: interfaceLocale,
        libraries: 'geometry,places',
      },
      yesIWantToUseGoogleMapApiInternals: true,
    };

    return (
      <div styleName="map-container" style={{ height }} ref={refContainer}>
        <GoogleMapReact {...mapProps} />
      </div>
    );
  }
}

GoogleMap.propTypes = {
  interfaceLocale: PropTypes.string.isRequired,
  center: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  zoom: PropTypes.number,
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  children: PropTypes.node,
  google: PropTypes.object,
  geoipCoords: PropTypes.object,
  options: PropTypes.func,
  autosetCenterToUserGeolocation: PropTypes.bool,
  ...geoPropTypes,
};

GoogleMap.defaultProps = {
  height: 400,
  options: () => ({ scrollwheel: false }),
  autosetCenterToUserGeolocation: false,
};

const localeSelector = makeSelectLocale();
const userLatLngSelector = makeSelectUserLatLngAsObject();
const enhance = compose(
  geolocated(),
  connect(state => ({
    interfaceLocale: localeSelector(state),
    geoipCoords: userLatLngSelector(state),
  })),
);

export default enhance(GoogleMap);
