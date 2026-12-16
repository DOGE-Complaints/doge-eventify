/**
 * Where
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, FormattedHTMLMessage, injectIntl } from 'react-intl';
import { connect } from 'react-redux';
import moment from 'moment';
import {
  Field,
  formValueSelector,
  arrayPush,
  arrayRemove,
  arraySplice,
} from 'redux-form';
import uuid from 'uuid';
import R from 'ramda';
import _ from 'lodash';

import { actionsMessages, dateTime } from 'commonMessages';
import {
  makeSelectUserId,
  makeSelectPlaces,
  makeSelectAddresses,
} from 'services/api/selectors';
import { actions as modalActions } from 'containers/ModalProvider';

import Places, { EditPlaceForm } from 'containers/Places';
import Translate from 'containers/Translate';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import Icon from 'components/Icon';
import Label from 'components/Label';
import Modal from 'components/Modal';
import Alert from 'components/Alert';
import FieldError from 'components/FieldError';
import FormControl from 'components/FormControl';
import { SelectTimeButton } from 'components/SelectTime';
import renderTextarea from 'components/Textarea/render';
import { EventSchedulingTypeEnum } from 'core/evt-enums';
import { ActiveLangSwitch } from 'containers/ContentEditLangs';
import placesMessages from 'containers/Places/messages';
import styles from '../styles.scss';
import * as FormFields from '../Fields';
import { FORM_NAME } from '../constants';
import messages from '../messages';

const propTypes = {
  addLocation: PropTypes.func.isRequired,
  changeLocation: PropTypes.func.isRequired,
  removeLocation: PropTypes.func.isRequired,
  showEditPlaceModal: PropTypes.func.isRequired,

  places: PropTypes.object,
  addresses: PropTypes.object,
  locations: PropTypes.array,
  selectDateTimeOptions: PropTypes.array,
  blocked: PropTypes.bool,
  userId: PropTypes.number,
};

const defaultProps = {
  places: {},
  addresses: {},
  locations: [],
  selectDateTimeOptions: [],
  blocked: false,
  userId: null,
};

class Where extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      removeLocationsModalShow: false,
      locationModalShow: false,
      locationInModalIndex: null,
      locationModalBuffer: null,
      showError: false,
    };
  }

  onEditPlaceButtonClick = e => {
    e.preventDefault();

    const { locations, showEditPlaceModal, places } = this.props;
    const index = e.target.value || e.currentTarget.value;
    const place = _.get(places, _.get(locations, `${index}.placeId`), {});

    showEditPlaceModal(place);
  };

  onRemoveButtonClick = e => {
    e.preventDefault();

    const { locations, places, addresses } = this.props;
    const index = e.target.value || e.currentTarget.value;
    const location = _.get(locations, index, {});
    const placeTitle = _.get(places, [location.placeId, 'title']);
    const locationTitle = (
      <span>
        {placeTitle && (
          <b>
            <Translate value={placeTitle} />,{' '}
          </b>
        )}
        {_.get(addresses, [location.addressId, 'address'])}
      </span>
    );

    this.props.removeLocation(index, locationTitle);
  };

  handleAddAddress = address => {
    this.setState({
      locationModalBuffer: {
        ...this.state.locationModalBuffer,
        addressId: address.id,
        placeId: undefined,
      },
      showError: false,
    });
  };

  handleAddPlace = place => {
    this.setState({
      locationModalBuffer: {
        ...this.state.locationModalBuffer,
        placeId: place.id,
        addressId: place.addressId,
      },
      showError: false,
    });
  };

  handleAddLocation = location => {
    this.setState({
      locationModalBuffer: location,
      showError: false,
    });
  };

  handleSuggestionFound = data => {
    if (_.isEmpty(data.places)) {
      this.handleAddAddress(data);
    }
  };

  showLocationModal = e => {
    let locationInModalIndex = _.get(e, 'currentTarget.value', null);

    if (_.isEmpty(locationInModalIndex)) {
      locationInModalIndex = null;
    } else {
      locationInModalIndex = parseInt(locationInModalIndex, 10);
    }

    const locationModalBuffer = _.isNil(locationInModalIndex)
      ? null
      : _.get(this.props.locations, locationInModalIndex, null);

    this.setState({
      locationModalShow: true,
      locationInModalIndex,
      locationModalBuffer,
      showError: false,
    });
  };

  handleSaveLocationInModal = () => {
    const { addLocation, changeLocation } = this.props;
    const { locationInModalIndex, locationModalBuffer } = this.state;

    if (
      !_.isNil(locationInModalIndex) &&
      (_.has(locationModalBuffer, 'uuid') || _.has(locationModalBuffer, 'id'))
    ) {
      changeLocation(locationInModalIndex, locationModalBuffer);

      this.hideLocationModal();
    } else if (_.isObject(locationModalBuffer)) {
      const locationExists =
        locationModalBuffer.id && locationModalBuffer.isLocation;
      const locId = locationExists ? undefined : uuid();
      addLocation({
        uuid: locId,
        key: locId,
        ...locationModalBuffer,
      });

      this.hideLocationModal();
    } else {
      this.setState({
        showError: true,
      });
    }
  };

  hideLocationModal = () => {
    this.setState({
      locationModalShow: false,
    });
  };

  renderError({ meta }) {
    const { invalid, error } = meta;
    const notOnlyPaymentOptionsError = _.some(
      error,
      locationError => _.size(_.omit(locationError, 'paymentOptions')) > 0,
    );

    const showError = invalid && notOnlyPaymentOptionsError;
    return showError ? <FieldError>{error}</FieldError> : null;
  }

  renderLocationsList() {
    const {
      locations,
      selectDateTimeOptions,
      blocked,
      places,
      addresses,
    } = this.props;
    const listEmpty = R.or(R.isNil(locations), R.isEmpty(locations));
    const multipleLocations = !listEmpty && locations.length > 1;
    const iconStyle = {
      padding: '0 6px',
      position: 'relative',
      verticalAlign: 'middle',
    };

    return listEmpty ? null : (
      <div>
        {!listEmpty &&
          locations.map((location, index) => {
            const address = _.isObject(_.get(location, 'address'))
              ? location.address
              : _.get(addresses, location.addressId);

            let place = null;
            if (_.isObject(_.get(location, 'place'))) {
              place = location.place;
            } else if (_.has(location, 'placeId')) {
              place = _.get(places, location.placeId);
            }
            const key =
              location.key ||
              location.id ||
              `${location.addressId}${location.placeId}`;
            const isNewLocation = !_.has(location, 'id');

            return (
              <div key={key}>
                <FormControl inCollapse>
                  <p style={{ margin: multipleLocations ? null : 0 }}>
                    <span style={{ marginRight: 6, verticalAlign: 'middle' }}>
                      {multipleLocations && `${index + 1}. `}
                      {place ? (
                        <span>
                          <b>
                            <Translate value={place.title} />
                          </b>
                          {`, ${address.address}`}
                        </span>
                      ) : (
                        address.address
                      )}
                    </span>

                    {isNewLocation && (
                      <Icon
                        name="pen"
                        value={index}
                        onClick={this.showLocationModal}
                        style={iconStyle}
                        fontSize="16px"
                        color="green"
                        size="md"
                        disabled={blocked}
                        button
                      />
                    )}

                    <Icon
                      name="trash-alt"
                      source="fa"
                      value={index}
                      onClick={this.onRemoveButtonClick}
                      style={iconStyle}
                      fontSize="16px"
                      color="green"
                      size="md"
                      disabled={blocked}
                      button
                    />
                  </p>

                  {multipleLocations && (
                    <Field
                      name={`locations[${index}].dateTimeRules`}
                      component={SelectTimeButton}
                      options={selectDateTimeOptions}
                      type="select-multiple"
                      disabled={blocked}
                      styleName="time-sessions-select"
                      forceComplexValue
                      multi
                    />
                  )}
                </FormControl>

                <Field
                  name={`locations[${index}].dateTimeRules`}
                  component={({ meta }) => {
                    const { invalid, error } = meta;
                    const showError = invalid && error;
                    return showError ? (
                      <FieldError styleName="locations-error">
                        {error}
                      </FieldError>
                    ) : null;
                  }}
                />

                <FormControl
                  labelIntlMessage={messages.locationCommentLabel}
                  inCollapse
                >
                  <FormFields.MultiLanguageText
                    name={`locations[${index}].description`}
                    minRows={4}
                    component={renderTextarea}
                    icon={<ActiveLangSwitch />}
                    readOnly={blocked}
                  />
                </FormControl>
              </div>
            );
          })}
      </div>
    );
  }

  renderLocationModal = () => {
    const { blocked, locations } = this.props;
    const {
      locationModalShow,
      locationModalBuffer,
      locationInModalIndex,
      showError,
    } = this.state;

    const titleIntl = _.isNil(locationInModalIndex)
      ? actionsMessages.addLocation
      : actionsMessages.editLocation;

    const successBtnMsg = _.isNil(locationInModalIndex)
      ? actionsMessages.addText
      : actionsMessages.saveText;
    let selectedEntitites = [...locations];

    if (locationModalBuffer && _.isNil(locationInModalIndex)) {
      selectedEntitites = [...locations, locationModalBuffer];
    } else if (!_.isNil(locationInModalIndex)) {
      selectedEntitites.splice(locationInModalIndex, 1);
      selectedEntitites.push(locationModalBuffer);
    }

    const initialAddressId = _.isNil(locationInModalIndex)
      ? null
      : _.get(locations, [locationInModalIndex, 'addressId'], null);

    return (
      <Modal
        titleIntl={titleIntl}
        hideModal={this.hideLocationModal}
        size="large"
        show={locationModalShow}
      >
        <div>
          <p>
            <FormattedHTMLMessage {...messages.whereDescription} />
          </p>

          {showError && (
            <p>
              <FieldError>
                <FormattedMessage
                  {...messages.locationDialogAddressOrPlaceRequiredError}
                />
              </FieldError>
            </p>
          )}

          <FormControl labelIntlMessage={messages.locationSearchFieldLabel}>
            <Places
              initialAddressId={initialAddressId}
              onAddAddress={this.handleAddAddress}
              onAddPlace={this.handleAddPlace}
              onAddLocation={this.handleAddLocation}
              onSuggestionFound={this.handleSuggestionFound}
              disabled={blocked}
              selectedEntitites={selectedEntitites}
            />
          </FormControl>

          <Row end="xs" middle="xs">
            <Col xs={6} sm={4} md={3}>
              <Button
                type="success"
                onClick={this.handleSaveLocationInModal}
                wide
              >
                <FormattedMessage {...successBtnMsg} />
              </Button>
            </Col>

            <Col xs={6} sm={4} md={3}>
              <Button type="info" onClick={this.hideLocationModal} wide>
                <FormattedMessage {...actionsMessages.cancelText} />
              </Button>
            </Col>
          </Row>
        </div>
      </Modal>
    );
  };

  renderAddLocationBtn = () => {
    const { blocked } = this.props;

    return (
      <button
        type="button"
        styleName="add-location-btn"
        onClick={this.showLocationModal}
        disabled={blocked}
      >
        <Icon
          name="plus"
          color="inherit"
          fontSize="14px"
          containerClassName={styles['add-location-btn__icon']}
        />
        <FormattedMessage {...actionsMessages.addLocation} />
      </button>
    );
  };

  render() {
    const { locations } = this.props;
    const showMoreThanOneAlert = locations.length > 1;

    return (
      <div data-form-control>
        {showMoreThanOneAlert && (
          <Alert styleName="locations-alert">
            <FormattedMessage {...messages.moreThanOneLocationsAlert} />
          </Alert>
        )}

        <div>
          <Label fontWeight="normal" doubleOffset withStar>
            <FormattedHTMLMessage {...messages.locationsLabel} />
          </Label>
        </div>

        {this.renderLocationsList()}

        {this.renderAddLocationBtn()}

        <Field name="locations" component={this.renderError} />

        {this.renderLocationModal()}
      </div>
    );
  }
}

Where.propTypes = propTypes;
Where.defaultProps = defaultProps;

const selector = formValueSelector(FORM_NAME);
const selectUserId = makeSelectUserId();

const selectPlaces = makeSelectPlaces();
const selectAddresses = makeSelectAddresses();

const ConnectedWhere = connect(
  (state, props) => {
    const { intl } = props;
    const locations = selector(state, 'locations') || [];
    const activeSchedulingType = selector(state, 'schedulingType');
    const isSpecificDatesInRegularShown = selector(
      state,
      'showSpecificDatesInRegular',
    );
    let dateTimeIntersections = [];

    if (activeSchedulingType === EventSchedulingTypeEnum.SPECIFIC_DATES.name) {
      const specificDates = selector(state, 'specificDates') || [];
      const sessions = selector(state, 'sessions') || [];
      dateTimeIntersections = specificDates.map(date => {
        const day = moment(date).format('DD/MM');
        return _.get(sessions, [date, 'rules'], [])
          .filter(rule => !_.isEmpty(_.get(rule, 'startTime', '')))
          .map(rule => ({
            label: `${day} ${rule.startTime}`,
            value: `${day} ${rule.startTime}`,
            date,
            startTime: rule.startTime,
            schedulingType: activeSchedulingType,
          }));
      });
    } else {
      let weekDays;
      if (activeSchedulingType === EventSchedulingTypeEnum.REGULAR.name) {
        weekDays = selector(state, 'regularWeekDays') || [];
      } else {
        weekDays = selector(state, 'exhibitionWeekDays') || [];
      }
      dateTimeIntersections = weekDays.map(day => {
        let name = day.title.slice(0, 3).toUpperCase();
        if (activeSchedulingType === EventSchedulingTypeEnum.REGULAR.name) {
          name = `${name} (${day.weekNumber} ${intl.formatMessage(
            dateTime.weekLowercase,
          )})`;
        }
        return day.timeRules
          .filter(rule => !_.isEmpty(_.get(rule, 'startTime', '')))
          .map(rule => ({
            label: `${name} ${rule.startTime}`,
            value: `${name} ${rule.startTime}`,
            weekNumber: day.weekNumber,
            weekDay: day.weekDay,
            startTime: rule.startTime,
            endTime: rule.endTime,
            schedulingType: activeSchedulingType,
          }));
      });
    }

    if (
      activeSchedulingType === EventSchedulingTypeEnum.REGULAR.name &&
      isSpecificDatesInRegularShown
    ) {
      const specificDatesInRegular =
        selector(state, 'specificDatesInRegular') || [];
      const sessions = selector(state, 'sessions') || [];
      const specificDatesIntersections = specificDatesInRegular.map(date => {
        const day = moment(date).format('DD/MM');
        return _.get(sessions, [date, 'rules'], [])
          .filter(rule => !_.isEmpty(_.get(rule, 'startTime', '')))
          .map(rule => ({
            label: `${day} ${rule.startTime}`,
            value: `${day} ${rule.startTime}`,
            date,
            startTime: rule.startTime,
            schedulingType: EventSchedulingTypeEnum.SPECIFIC_DATES.name,
          }));
      });

      dateTimeIntersections = [
        ...dateTimeIntersections,
        ...specificDatesIntersections,
      ];
    }

    const selectDateTimeOptions = _.uniqBy(
      _.flatten(dateTimeIntersections),
      'value',
    );

    return {
      locations,
      selectDateTimeOptions,
      userId: selectUserId(state),
      places: selectPlaces(state),
      addresses: selectAddresses(state),
    };
  },
  dispatch => ({
    removeLocation(index, locationTitle) {
      const removeAction = arrayRemove(FORM_NAME, 'locations', index);

      dispatch(
        modalActions.showModal({
          titleIntl: actionsMessages.deleteLocation,
          children: ({ hideModal }) => (
            <div>
              <p>
                <FormattedMessage
                  {...messages.locationDeleteModalText}
                  values={{
                    location: locationTitle,
                  }}
                />
              </p>
              <Row>
                <Col xs={6}>
                  <Button
                    type="success"
                    onClick={() => {
                      dispatch(removeAction);
                      hideModal();
                    }}
                    wide
                  >
                    <FormattedMessage
                      {...messages.locationDeleteModalConfirm}
                    />
                  </Button>
                </Col>
                <Col xs={6}>
                  <Button type="info" onClick={hideModal} wide>
                    <FormattedMessage {...messages.locationDeleteModalCancel} />
                  </Button>
                </Col>
              </Row>
            </div>
          ),
        }),
      );
    },
    addLocation(location) {
      dispatch(arrayPush(FORM_NAME, 'locations', location));
    },
    changeLocation(index, data) {
      dispatch(arraySplice(FORM_NAME, 'locations', index, 1, data));
    },
    showEditPlaceModal(place, props) {
      dispatch(
        modalActions.showModal({
          titleIntl: placesMessages.editPlace,
          children: ({ hideModal }) => (
            <EditPlaceForm
              {...props}
              id={place.id}
              initialValues={{
                title: place.title,
                description: place.description,
              }}
              onHide={hideModal}
            />
          ),
        }),
      );
    },
  }),
)(Where);

export default injectIntl(ConnectedWhere);
