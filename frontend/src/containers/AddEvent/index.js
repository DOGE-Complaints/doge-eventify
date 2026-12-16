/**
 * AddEvent
 */

import React from 'react';
import PropTypes from 'prop-types';
import Helmet from 'react-helmet';
import { destroy, initialize } from 'redux-form';
import { injectIntl, intlShape } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector, createSelector } from 'reselect';
import _ from 'lodash';

import {
  EventSchedulingTypeEnum,
  ReviewStatusEnum,
  PricePerEnum,
} from 'core/evt-enums';
import { makeSelectUserCountryCurrency } from 'services/geolocation';
import {
  makeSelectEvents,
  makeSelectOrganisers,
  makeSelectActiveOrganiserId,
  makeSelectUserOrganisers,
  makeSelectAllUrls,
} from 'services/api/selectors';
import {
  makeSelectAddEventDefaultEndTime,
  makeSelectAddEventDefaultStartTime,
} from './selectors';
import { actions as modalActions } from 'containers/ModalProvider';
import { CreateEventModal } from 'components/OrganiserWizard';
import mapEventDataToForm from './mapEventDataToForm';
import { FORM_NAME } from './constants';
import FormContainer from './FormContainer';
import messages from './messages';

const containerStyle = {
  maxWidth: 748,
  paddingBottom: 128,
  marginLeft: 'auto',
  marginRight: 'auto',
};

const newEventEmptyValues = {
  ageCategories: [],
  schedulingType: EventSchedulingTypeEnum.SPECIFIC_DATES.name,
  languages: [],
  contentLangs: [],
  specificDates: [],
  regularWeekDays: [],
  exhibitionWeekDays: [],
  locations: [],
  holidayBreaks: [],
  urls: [],
  contacts: [],
  tags: [],
  status: ReviewStatusEnum.NULL.name,
  published: false,
  priceGroups: [],
};

const propTypes = {
  intl: intlShape.isRequired,
  destroyForm: PropTypes.func.isRequired,
  showCreateEventDialog: PropTypes.func.isRequired,

  event: PropTypes.object,
  eventUrls: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.object),
    PropTypes.object,
  ]),
  eventId: PropTypes.number,
  isNewEvent: PropTypes.bool,
  activeOrganiser: PropTypes.object,
  activeOrganiserId: PropTypes.number,
  defaultStartTime: PropTypes.string,
  defaultEndTime: PropTypes.string,
  defaultPriceGroupValue: PropTypes.object,
  showPreview: PropTypes.bool,
};

const defaultProps = {
  event: null,
  eventUrls: [],
  eventId: null,
  isNewEvent: false,
  activeOrganiser: null,
  activeOrganiserId: null,
  defaultStartTime: '',
  defaultEndTime: '',
  defaultPriceGroupValue: {},
  showPreview: false,
};

class AddEvent extends React.PureComponent {
  componentDidMount() {
    const { isNewEvent, activeOrganiserId, showCreateEventDialog } = this.props;

    if (isNewEvent && !activeOrganiserId) {
      showCreateEventDialog();
    }
  }

  // UNSAFE_componentWillReceiveProps(nextProps) {
  //   const {
  //     activeOrganiserId,
  //     changeActiveOrganiserId,
  //     replaceLocation,
  //   } = this.props;
  //   const nextActiveOrganiserId = nextProps.activeOrganiserId;
  //   const activeOrganiserChanged = activeOrganiserId !== nextActiveOrganiserId;
  //
  //   const organiserIdFromLocation = this.getOrganiserIdFromLocation(
  //     nextProps.location,
  //   );
  //
  //   if (
  //     organiserIdFromLocation !== activeOrganiserId &&
  //     organiserIdFromLocation
  //   ) {
  //     changeActiveOrganiserId(organiserIdFromLocation);
  //   }
  //
  //   if (organiserIdFromLocation) {
  //     replaceLocation({
  //       path: '/add-event',
  //       search: '',
  //     });
  //   } else {
  //     if (activeOrganiserChanged && nextActiveOrganiserId) {
  //       this.updateContentEditLangs(nextProps);
  //
  //       this.props.initializeForm(this.getFormInitialValues(nextProps));
  //     }
  //   }
  // }

  getNewEventFormInitialValues = props => {
    const {
      activeOrganiser: organiser,
      defaultStartTime,
      defaultEndTime,
      defaultPriceGroupValue,
    } = props;

    /**
     * If organiser not loaded or selected
     */
    if (!_.isObject(organiser)) return newEventEmptyValues;

    /**
     * If organiser exist
     */
    // languages and content languages
    const languages = _.isEmpty(organiser.languages)
      ? _.keys(organiser.title)
      : organiser.languages;

    // price groups
    const priceGroups = _.isEmpty(organiser.priceCategories)
      ? [{ ...defaultPriceGroupValue, priceCategoryId: null }]
      : _.map(organiser.priceCategories, id => ({
          ...defaultPriceGroupValue,
          priceCategoryId: id,
        }));

    const exhibitionDefaultTimeField = {
      exhibitionDefaultTime: {
        startTime: defaultStartTime,
        endTime: defaultEndTime,
      },
    };

    return {
      ...newEventEmptyValues,
      ...exhibitionDefaultTimeField,
      languages,
      priceGroups,
      urls: _.get(organiser, 'urls') || [],
      contacts: _.get(organiser, 'contacts') || [],
      paymentOptions: _.get(organiser, 'paymentOptions') || [],
    };
  };

  getEditEventFormInitialValues = ({ event, eventUrls }) => {
    const formDataFromEvent = mapEventDataToForm({ event, eventUrls });
    const exhibitionDefaultTimeField = {
      exhibitionDefaultTime: {
        startTime: _.get(this.props, 'defaultStartTime'),
        endTime: _.get(this.props, 'defaultEndTime'),
      },
    };

    return {
      ...newEventEmptyValues,
      ...formDataFromEvent,
      ...exhibitionDefaultTimeField,
    };
  };

  getFormInitialValues = props => {
    const finalProps = props || this.props;
    const { isNewEvent } = finalProps;

    return isNewEvent
      ? this.getNewEventFormInitialValues(finalProps)
      : this.getEditEventFormInitialValues(finalProps);
  };

  render() {
    const {
      isNewEvent,
      eventId,
      event,
      eventUrls,
      showPreview,
      intl: { formatMessage },
    } = this.props;
    const initialValues = this.getFormInitialValues();
    const metaTitleMsg = isNewEvent
      ? messages.addEventMetaTitle
      : messages.editEventMetaTitle;

    return (
      <div style={containerStyle}>
        <Helmet title={formatMessage(metaTitleMsg)} />

        <FormContainer
          eventId={eventId}
          eventData={event}
          eventUrls={eventUrls}
          initialValues={initialValues}
          showPreview={showPreview}
        />
      </div>
    );
  }
}

AddEvent.propTypes = propTypes;
AddEvent.defaultProps = defaultProps;

const eventIdSelector = (state, props) => props.eventId;

const eventSelector = createSelector(
  eventIdSelector,
  makeSelectEvents(),
  (eventId, events) => (eventId ? _.get(events, eventId) : null),
);

const isNewEventSelector = createSelector(eventIdSelector, eventId => !eventId);

const urlsSelector = makeSelectAllUrls();
const eventUrlsSelector = createSelector(
  eventSelector,
  urlsSelector,
  (event, urls) => _.pick(urls, _.get(event, 'urls', [])),
);

const activeOrganiserSelector = createSelector(
  makeSelectActiveOrganiserId(),
  makeSelectOrganisers(),
  makeSelectUserOrganisers(),
  (activeOrganiserId, organisers, userOrganisers) => {
    if (!activeOrganiserId) return null;

    let returnValue = _.get(organisers, activeOrganiserId, null);

    if (!returnValue) {
      returnValue = _.get(
        _.keyBy(userOrganisers, 'id'),
        activeOrganiserId,
        null,
      );
    }

    return returnValue;
  },
);

const defaultPriceGroupValueSelector = createSelector(
  makeSelectUserCountryCurrency(),
  currency => {
    return {
      amount: '',
      currencyIso: currency,
      per: PricePerEnum.SESSION.name,
    };
  },
);

const mapStateToProps = createStructuredSelector({
  event: eventSelector,
  eventUrls: eventUrlsSelector,
  isNewEvent: isNewEventSelector,
  activeOrganiser: activeOrganiserSelector,
  activeOrganiserId: makeSelectActiveOrganiserId(),
  defaultStartTime: makeSelectAddEventDefaultStartTime(),
  defaultEndTime: makeSelectAddEventDefaultEndTime(),
  defaultPriceGroupValue: defaultPriceGroupValueSelector,
});

const mapDispatchToProps = dispatch => ({
  destroyForm: () => dispatch(destroy(FORM_NAME)),
  initializeForm: (data, keepDirty = false) =>
    dispatch(initialize(FORM_NAME, data, keepDirty)),
  showCreateEventDialog: () =>
    dispatch(
      modalActions.showModal({
        component: CreateEventModal,
        withoutCross: true,
      }),
    ),
});

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(AddEvent),
);
