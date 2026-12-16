/**
 * EventsViewMap
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, intlShape, injectIntl } from 'react-intl';
import { change, Field, getFormValues } from 'redux-form';
import { connect } from 'react-redux';
import Immutable from 'seamless-immutable';
import { createSelector } from 'reselect';
import { compose } from 'recompose';
import cx from 'classnames';
import shortId from 'shortid';
import _ from 'lodash';
import supercluster from 'points-cluster';
import { fitBounds } from 'google-map-react/utils';
import { geolocated, geoPropTypes } from 'react-geolocated';

import { withViewport } from 'core/responsive';
import { makeSelectCitiesArray } from 'services/api/selectors';
import Select from 'components/Select';
import GoogleMap from 'components/GoogleMap';
import Icon from 'components/Icon';
import { actions as modalAction } from 'containers/ModalProvider';
import PetersburgFormModal from 'components/PetersburgForm';
import { actionsMessages } from 'commonMessages';
import Marker from './Marker';
import './styles.scss';

const propTypes = {
  onChangeBounds: PropTypes.func.isRequired,
  showPetersburgForm: PropTypes.func.isRequired,
  intl: intlShape.isRequired,
  onAddCityClick: PropTypes.func.isRequired,
  pushTo: PropTypes.func.isRequired,

  availableCities: PropTypes.arrayOf(PropTypes.object),
  center: PropTypes.object,
  zoom: PropTypes.number,
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChange: PropTypes.func,
  points: PropTypes.arrayOf(PropTypes.object),
  showSearchButton: PropTypes.bool,
  onGoogleApiLoaded: PropTypes.func,
  gestureHandling: PropTypes.oneOf(['greedy', 'cooperative', 'none', 'auto']),
  showUserLocationButton: PropTypes.bool,
  className: PropTypes.string,
  viewport: PropTypes.object,
  showCities: PropTypes.bool,
  alwaysUpdateBounds: PropTypes.bool,

  ...geoPropTypes,
};

const defaultProps = {
  availableCities: null,
  onGoogleApiLoaded: _.noop,
  points: [],
  center: null,
  zoom: null,
  height: 290,
  showSearchButton: true,
  onChange: null,
  gestureHandling: 'auto',
  showUserLocationButton: false,
  className: null,
  viewport: {},
  showCities: true,
  alwaysUpdateBounds: false,
};

const getClusterSelector = createSelector(
  props =>
    _.get(props, 'points', []).map(instance => ({
      instance,
      lat: _.toNumber(instance.lat),
      lng: _.toNumber(instance.lng),
    })),
  points => {
    let radius = 32;
    if (window && window.innerWidth > 767) {
      radius = 24;
    }
    return supercluster(Immutable.asMutable(points, { deep: true }), {
      minZoom: 0,
      maxZoom: 26,
      radius,
    });
  },
);

class EventsViewMap extends React.PureComponent {
  constructor(props) {
    super(props);

    this.optionButtonProps = {
      onSelect: () => {
        this.props.onAddCityClick();
      },
      render: () => (
        <span styleName="add-city-btn">
          <FormattedMessage {...actionsMessages.addYourCity} />
        </span>
      ),
    };

    this.cityChanged = true;

    const selectedCityExist = _.every([
      _.has(props.selectedCity, 'lat'),
      _.has(props.selectedCity, 'lng'),
    ]);

    this.state = {
      googleApiLoaded: false,
      zoom: _.get(props.selectedCity, 'zoom') || 0,
      center: selectedCityExist
        ? {
            lat: props.selectedCity.lat,
            lng: props.selectedCity.lng,
          }
        : {},
      showSearchButton: true,
      bounds: props.mapBounds,
    };
  }

  componentDidMount() {
    if (!_.isNil(this.props.selectedCity)) {
      this.handleCityChange(this.props.selectedCity);
    }
    if (!_.isNil(this.props.mapBounds)) {
      if (_.isElement(this.mapContainerNode)) {
        const { center, zoom, newBounds } = fitBounds(this.props.mapBounds, {
          width: this.mapContainerNode.offsetWidth,
          height: this.mapContainerNode.offsetHeight,
        });

        if (this.map) {
          this.map.setZoom(zoom);
          this.map.setCenter(center);
        }

        this.setState({
          zoom,
          center,
          bounds: newBounds,
        });
      }
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (
      _.get(this.props, 'selectedCity') !== _.get(nextProps, 'selectedCity')
    ) {
      this.handleCityChange(nextProps.selectedCity);
    }
  }

  handleMapChange = ({ zoom, center, bounds, ...rest }) => {
    if (this.props.onChange)
      this.props.onChange({ zoom, center, bounds, ...rest });
    if (this.props.alwaysUpdateBounds) this.props.onChangeBounds(bounds);

    this.setState({
      zoom,
      center,
      bounds,
      showSearchButton: !this.cityChanged,
    });

    if (this.cityChanged) {
      this.props.onChangeBounds(bounds);
      this.cityChanged = false;
    }
  };

  handleGoogleApiLoaded = ({ map, maps }) => {
    this.map = map;

    this.setState({
      googleApiLoaded: true,
    });

    this.props.onGoogleApiLoaded({ map, maps });
  };

  showPetersburgContent = () => {
    if (typeof window !== 'undefined' && window.requestIdleCallback) {
      window.requestIdleCallback(
        () => {
          let dialogShown = localStorage.getItem('dialogShown');

          if (!dialogShown) {
            this.props.showPetersburgForm();
            localStorage.setItem('dialogShown', true);
          }
        },
        { timeout: 25000 },
      );
    }
  };

  handleCityChange = city => {
    if (_.isNil(city)) return;

    if (this.state.googleApiLoaded) {
      this.map.setZoom(city.zoom);
      this.map.setCenter(city);
    }

    if (city.title === 'Saint Petersburg') this.showPetersburgContent();

    this.cityChanged = true;
    this.setState({
      zoom: city.zoom,
      center: city,
    });
  };

  handleClickSearchButton = e => {
    e.preventDefault();

    this.props.onChangeBounds(this.state.bounds);
    this.setState({
      showSearchButton: false,
    });
  };

  incZoom = () => {
    this.setState({
      zoom: this.state.zoom + 1,
    });
  };

  decZoom = () => {
    const { zoom } = this.state;
    this.setState({
      zoom: zoom > 0 ? zoom - 1 : 0,
    });
  };

  createMapOptions = () => {
    const { gestureHandling } = this.props;
    return {
      scrollwheel: false,
      disableDefaultUI: true,
      gestureHandling,
    };
  };

  renderMarkers = () => {
    const { points } = this.props;
    const { bounds, zoom, googleApiLoaded } = this.state;
    if (googleApiLoaded && bounds && zoom && points.length) {
      const getCluster = getClusterSelector(this.props);
      const cluster = getCluster({ bounds, zoom });
      return cluster.map(({ wx, wy, numPoints, points }) => (
        <Marker
          key={shortId.generate()}
          lat={wy}
          lng={wx}
          numPoints={numPoints}
          points={points}
          balloonContainer={this}
          maps={this.state.maps}
          pushTo={this.props.pushTo}
        />
      ));
    }
    return null;
  };

  renderCitySelect = props => {
    const { input, meta, ...restProps } = props;
    const { value, onChange, onBlur } = input;

    const selectProps = {
      ...restProps,
      onChange: val => onChange(val),
      onBlur: () => onBlur(input.value),
      invalid: meta.touched && meta.invalid,
      error: meta.error,
      name: input.name,
      value,
    };

    return <Select {...selectProps} />;
  };

  setMapCenterToUserPos = () => {
    const { positionError, coords } = this.props;

    if (!positionError && coords && this.map) {
      const newCenter = {
        lat: coords.latitude,
        lng: coords.longitude,
      };
      const newZoom = 12;
      this.map.setCenter(newCenter);
      this.map.setZoom(newZoom);
    }
  };

  storeMapContainerRef = mapContainerNode => {
    this.mapContainerNode = mapContainerNode;
  };

  renderUserLocationButton = () => {
    return (
      <button
        styleName="user-location-btn"
        type="button"
        onClick={this.setMapCenterToUserPos}
      >
        <svg width="56" height="56" xmlnsXlink="http://www.w3.org/1999/xlink">
          <defs>
            <circle id="b" cx="24" cy="24" r="24" />
            <filter
              x="-14.6%"
              y="-10.4%"
              width="129.2%"
              height="129.2%"
              filterUnits="objectBoundingBox"
              id="a"
            >
              <feOffset dy="2" in="SourceAlpha" result="shadowOffsetOuter1" />
              <feGaussianBlur
                stdDeviation="2"
                in="shadowOffsetOuter1"
                result="shadowBlurOuter1"
              />
              <feColorMatrix
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 0"
                in="shadowBlurOuter1"
              />
            </filter>
          </defs>
          <g fill="none" fillRule="evenodd">
            <g transform="translate(4 2)">
              <use fill="#000" filter="url(#a)" xlinkHref="#b" />
              <use fill="#F5F5F5" xlinkHref="#b" />
            </g>
            <path
              d="M15 25.67L39 15 28.33 39c-.08-5.86-.85-9.52-2.33-11-1.48-1.48-5.14-2.25-11-2.33z"
              fill="currentColor"
            />
          </g>
        </svg>
      </button>
    );
  };

  render() {
    const {
      className,
      showUserLocationButton,
      isGeolocationAvailable,
      viewport: { isMobile },
    } = this.props;
    const { showSearchButton, googleApiLoaded } = this.state;
    const zoom = this.state.zoom || this.props.zoom;
    const center = this.state.center || this.props.center;
    const searchButtonStyleName = cx('search-btn', {
      'search-btn--show': showSearchButton,
    });

    return (
      <div styleName="container" className={className}>
        <div styleName="map-container">
          <div styleName="zoom-controls">
            <button type="button" styleName="zoom-inc" onClick={this.incZoom} />
            <button type="button" styleName="zoom-dec" onClick={this.decZoom} />
          </div>

          {this.props.showSearchButton && (
            <button
              type="button"
              styleName={searchButtonStyleName}
              onClick={this.handleClickSearchButton}
            >
              <Icon name="refresh" color="green" fontSize="16px" />
              <span styleName="search-btn_text">
                <FormattedMessage {...actionsMessages.searchThisArea} />
              </span>
            </button>
          )}

          {showUserLocationButton &&
            isGeolocationAvailable &&
            googleApiLoaded &&
            this.renderUserLocationButton()}

          <GoogleMap
            refContainer={this.storeMapContainerRef}
            center={center}
            zoom={zoom}
            height={this.props.height}
            options={this.createMapOptions}
            onChange={this.handleMapChange}
            onGoogleApiLoaded={this.handleGoogleApiLoaded}
            yesIWantToUseGoogleMapApiInternals
          >
            {this.renderMarkers()}
          </GoogleMap>
        </div>

        {this.props.showCities && (
          <div styleName="select-container">
            <Field
              name="cityId"
              component={this.renderCitySelect}
              options={this.props.availableCities}
              valueKey="id"
              labelKey="title"
              placeholder={this.props.intl.formatMessage(
                actionsMessages.selectCity,
              )}
              className="with-geo-icon"
              optionButton={this.optionButtonProps}
              searchable={!isMobile}
              simpleValue
            />
          </div>
        )}
      </div>
    );
  }
}

EventsViewMap.propTypes = propTypes;
EventsViewMap.defaultProps = defaultProps;

const mapBoundsSelector = createSelector(getFormValues('filter'), formValues =>
  _.get(formValues, 'mapBounds', null),
);

function mapStateToProps(state) {
  const citiesSelector = makeSelectCitiesArray();
  return {
    mapBounds: mapBoundsSelector(state),
    availableCities: citiesSelector(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    onChangeBounds: bounds => dispatch(change('filter', 'mapBounds', bounds)),
    showPetersburgForm: () =>
      dispatch(
        modalAction.showModal({
          component: PetersburgFormModal,
        }),
      ),
  };
}

export default compose(
  geolocated(),
  withViewport(),
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
)(EventsViewMap);
