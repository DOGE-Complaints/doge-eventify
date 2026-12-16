/**
 * Places
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import R from 'ramda';
import { Overlay } from 'react-overlays';
import _ from 'lodash';

import { placeActions, addressActions } from 'services/api/actions';
import { makeSelectPlaces } from 'services/api/selectors';
import Translate from 'containers/Translate';
import withGoogleMapsApi from 'components/withGoogleMapsApi';
import Icon from 'components/Icon';
import PlaceAutocomplete from 'components/PlaceAutocomplete';
import GoogleMap, { Marker } from 'components/GoogleMap';
import CreateNewPlaceModal from './CreateNewPlaceModal';
import messages from './messages';
import styles from './styles.scss';

function parseCoordPointStr(str) {
  const coordsArray = str.slice(1, -1).split(',');
  return {
    lat: parseFloat(coordsArray[0]),
    lng: parseFloat(coordsArray[1]),
  };
}

function createCoordPointStr(coords) {
  return `(${coords.lat},${coords.lng})`;
}

function getGooglePlaceAddrComponent(type, components) {
  const comp = components.find(c => c.types.includes(type));
  if (comp) return comp.long_name;

  return null;
}

function loadPlaceDetailsFromGoogle(geocoder, placeId) {
  return new Promise((resolve, reject) => {
    geocoder.geocode({ placeId }, (results, status) => {
      if (status === 'OK') {
        const gmaps = results[0];
        const addressComponents = gmaps.address_components;
        const location = gmaps.geometry.location;
        const lat = location.lat();
        const lng = location.lng();
        const postalCode = getGooglePlaceAddrComponent(
          'postal_code',
          addressComponents,
        );
        const address = [
          // getGooglePlaceAddrComponent('country', addressComponents),
          // getGooglePlaceAddrComponent('locality', addressComponents),
          getGooglePlaceAddrComponent(
            'administrative_area_level_1',
            addressComponents,
          ),
          getGooglePlaceAddrComponent(
            'administrative_area_level_2',
            addressComponents,
          ),
          getGooglePlaceAddrComponent(
            'administrative_area_level_3',
            addressComponents,
          ),
          getGooglePlaceAddrComponent(
            'administrative_area_level_4',
            addressComponents,
          ),
          getGooglePlaceAddrComponent('route', addressComponents),
          getGooglePlaceAddrComponent('street_number', addressComponents),
        ]
          .filter(o => !!o)
          .join(', ');
        resolve({
          data: {
            address,
            postalCode,
            point: createCoordPointStr({ lat, lng }),
          },
          googlePlaceId: placeId,
        });
      } else {
        reject(new Error('Google geocode request ended with status', status));
      }
    });
  });
}

const isValidTranslate = t =>
  typeof t === 'object' && Object.keys(t).length > 0;

const propTypes = {
  onAddAddress: PropTypes.func.isRequired,
  onAddPlace: PropTypes.func.isRequired,
  onAddLocation: PropTypes.func.isRequired,
  createAddressFromGoogle: PropTypes.func.isRequired,
  loadPlaceAddress: PropTypes.func.isRequired,
  loadAddressDetails: PropTypes.func.isRequired,

  initialAddressId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  places: PropTypes.object,
  selectedEntitites: PropTypes.arrayOf(PropTypes.object),
  onSuggestionFound: PropTypes.func,
  googleGeocoder: PropTypes.object,
  disabled: PropTypes.bool,
};
const defaultProps = {
  initialAddressId: null,
  places: {},
  selectedEntitites: [],
  onSuggestionFound: _.noop,
  googleGeocoder: null,
  disabled: false,
};

class Places extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      selectedAddress: null,
      createPlaceModalShow: false,
      mapParams: {
        zoom: 0,
        width: 0,
        height: 0,
      },
    };
  }

  componentDidMount() {
    if (this.props.initialAddressId) {
      this.props
        .loadAddressDetails(this.props.initialAddressId)
        .then(({ error, payload }) => {
          if (!error) {
            const address = payload.rawResponse;
            this.setState({
              selectedAddress: {
                data: address,
                coords: parseCoordPointStr(address.point),
              },
            });
          }
        });
    }
  }

  onClickAddAddress = e => {
    e.preventDefault();

    this.props.onAddAddress(this.state.selectedAddress.data);
  };

  onClickCreateNewPlace = e => {
    e.preventDefault();

    this.showCreatePlaceModal();
  };

  onCreatePlaceSuccess = ({ payload }) => {
    const newSelectedAddress = Object.assign({}, this.state.selectedAddress);
    newSelectedAddress.data.places.push(payload.rawResponse);

    this.setState({
      createPlaceModalShow: false,
      selectedAddress: newSelectedAddress,
    });
    this.props.onAddPlace(payload.rawResponse);
  };

  getMapCenter = () => {
    const { selectedAddress, mapParams } = this.state;

    if (!selectedAddress || !this.map) return null;

    const { coords } = selectedAddress;
    const zoom = mapParams.zoom || 15;
    const offsetX = 0;
    const offsetY = -180;
    const scale = 2 ** zoom;
    const worldCoordinateCenter = this.map
      .getProjection()
      .fromLatLngToPoint(new this.maps.LatLng(coords.lat, coords.lng));
    const pixelOffset = new this.maps.Point(
      offsetX / scale || 0,
      offsetY / scale || 0,
    );

    const worldCoordinateNewCenter = new this.maps.Point(
      worldCoordinateCenter.x - pixelOffset.x,
      worldCoordinateCenter.y + pixelOffset.y,
    );

    const newCenter = this.map
      .getProjection()
      .fromPointToLatLng(worldCoordinateNewCenter);

    return {
      lat: newCenter.lat(),
      lng: newCenter.lng(),
    };
  };

  handleMapLoaded = ({ map, maps }) => {
    this.map = map;
    this.maps = maps;
  };

  handleMapChange = params => {
    this.setState({
      mapParams: params,
    });
  };

  handlePlaceSuggestionSelect = suggestion => {
    if (suggestion.googlePlaceId) {
      loadPlaceDetailsFromGoogle(
        this.props.googleGeocoder,
        suggestion.googlePlaceId,
      )
        .then(resp => {
          const { googlePlaceId, data } = resp;
          return this.props.createAddressFromGoogle(googlePlaceId, {
            ...data,
            address: suggestion.address,
          });
        })
        .then(({ payload }) => {
          const address = payload.rawResponse;
          this.props.onSuggestionFound(address);
          this.setState({
            selectedAddress: {
              data: address,
              coords: parseCoordPointStr(address.point),
            },
          });
        });
    } else if (_.has(suggestion, 'addressId')) {
      // If selected from organiser locations.
      this.setState({
        selectedAddress: {
          data: {
            ...suggestion.address,
            places: suggestion.place ? [suggestion.place] : [],
          },
          coords: parseCoordPointStr(suggestion.address.point),
        },
      });

      this.props.onAddLocation({
        ...suggestion,
        isLocation: true,
      });
    } else {
      const { loadPlaceAddress, loadAddressDetails } = this.props;
      loadPlaceAddress(suggestion.id)
        .then(({ payload }) => loadAddressDetails(payload.rawResponse.id))
        .then(({ payload }) => {
          const address = payload.rawResponse;
          this.props.onSuggestionFound(address);
          this.setState({
            selectedAddress: {
              data: address,
              coords: parseCoordPointStr(address.point),
            },
          });
        });
    }
  };

  handleRequestCloseMarker = e => {
    e.preventDefault();

    this.setState({
      selectedAddress: null,
    });
  };

  showCreatePlaceModal = () => {
    this.setState({
      createPlaceModalShow: true,
    });
  };

  hideCreatePlaceModal = () => {
    this.setState({
      createPlaceModalShow: false,
    });
  };

  isSelected = obj => {
    const { selectedEntitites } = this.props;
    const objIsPlace = _.has(obj, 'addressId');
    const addressId = objIsPlace ? obj.addressId : obj.id;
    const placeId = objIsPlace ? obj.id : undefined;
    const index = _.findIndex(selectedEntitites, entity => {
      return objIsPlace
        ? entity.placeId === placeId && entity.addressId === addressId
        : entity.addressId === addressId && !entity.placeId;
    });

    return index >= 0;
  };

  storeMapWrapperRef = mapWrapper => {
    this.mapWrapper = mapWrapper;
  };

  renderMapElements = () => {
    const { selectedAddress } = this.state;

    if (!selectedAddress) return null;

    const { places } = this.props;
    const { data, coords } = selectedAddress;
    const addressPlaces = R.propOr([], 'places', data).filter(_.isObject);
    const placesNotEmpty = R.complement(R.isEmpty)(addressPlaces);

    return (
      <Marker
        lat={coords.lat}
        lng={coords.lng}
        onRequestClose={this.handleRequestCloseMarker}
      >
        <div styleName="balloon">
          {placesNotEmpty && (
            <div>
              <div styleName="balloon__heading">
                <FormattedMessage {...messages.selectPlace} />
              </div>

              {addressPlaces.map((o, index) => {
                const place = R.propOr(o, o.id, places);
                const selected = this.isSelected(place);
                return (
                  <button
                    key={place.id}
                    type="button"
                    styleName="balloon__btn"
                    disabled={selected}
                    onClick={e => {
                      e.preventDefault();
                      this.props.onAddPlace(place);
                    }}
                  >
                    {addressPlaces.length > 1 && (
                      <span styleName="balloon__btn__num">
                        {`${index + 1}.`}&nbsp;
                      </span>
                    )}

                    <span styleName="balloon__btn__inner">
                      <span styleName="balloon__btn__title">
                        <Translate value={place.title} />
                        {selected && (
                          <Icon
                            name="check-circle"
                            fontSize="16px"
                            color="gray"
                            containerClassName={
                              styles['balloon__btn__title__icon']
                            }
                          />
                        )}
                      </span>

                      {isValidTranslate(place.description) && (
                        <span styleName="balloon__btn__desc">
                          <Translate value={place.description} />
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div styleName="balloon__heading">
            {placesNotEmpty ? (
              <FormattedMessage {...messages.orAddress} />
            ) : (
              <FormattedMessage {...messages.selectAddress} />
            )}
          </div>

          <button
            type="button"
            styleName="balloon__btn"
            onClick={this.onClickAddAddress}
            disabled={this.isSelected(data)}
          >
            <div styleName="balloon__btn__title">
              {data.address}
              {this.isSelected(data) && (
                <Icon
                  name="check-circle"
                  fontSize="16px"
                  color="gray"
                  containerClassName={styles['balloon__btn__title__icon']}
                />
              )}
            </div>
          </button>

          <div>
            <button
              type="button"
              styleName="balloon__footer-btn"
              onClick={this.onClickCreateNewPlace}
            >
              <Icon
                name="pin"
                color="inherit"
                fontSize="20px"
                containerClassName={styles['balloon__footer-btn__icon']}
              />
              <FormattedMessage {...messages.createNewPlace} />
            </button>
          </div>
        </div>
      </Marker>
    );
  };

  render() {
    const { disabled } = this.props;
    const center = this.getMapCenter();

    return (
      <div>
        <div styleName="select-wrap">
          <PlaceAutocomplete
            onSelect={this.handlePlaceSuggestionSelect}
            disabled={disabled}
          />
        </div>

        <div styleName="map-wrap" ref={this.storeMapWrapperRef}>
          <GoogleMap
            center={center}
            onChange={this.handleMapChange}
            onGoogleApiLoaded={this.handleMapLoaded}
            yesIWantToUseGoogleMapApiInternals
          >
            {this.renderMapElements()}
          </GoogleMap>

          <Overlay
            placement="right"
            target={this.mapWrapper}
            show={this.state.createPlaceModalShow}
            onHide={this.hideCreatePlaceModal}
          >
            <CreateNewPlaceModal
              addressId={_.get(this.state, 'selectedAddress.data.id')}
              target={this.mapWrapper}
              onHide={this.hideCreatePlaceModal}
              onCreateSuccess={this.onCreatePlaceSuccess}
              disabled={disabled}
            />
          </Overlay>
        </div>
      </div>
    );
  }
}

Places.propTypes = propTypes;
Places.defaultProps = defaultProps;

const mapsStateToProps = createStructuredSelector({
  places: makeSelectPlaces(),
});

const mapDispatchToProps = dispatch => ({
  createAddressFromGoogle(googlePlaceId, data) {
    return dispatch(addressActions.putGoogleAddress(googlePlaceId, data));
  },
  loadPlaceAddress(placeId) {
    return dispatch(placeActions.loadAddress(placeId));
  },
  loadAddressDetails(id) {
    return dispatch(addressActions.loadById(id));
  },
});

export default connect(mapsStateToProps, mapDispatchToProps)(
  withGoogleMapsApi(Places),
);
