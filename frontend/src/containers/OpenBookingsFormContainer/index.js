/**
 *
 * OpenBookingsFormContainer
 */

import React from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { SubmissionError, change, reset, getFormValues } from 'redux-form';
import moment from 'moment';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { addNotification } from 'core/notifications';
import OpenBookingsForm from 'components/OpenBookingsForm';
import { ticketConfigActions } from 'services/api/actions';
import {
  makeSelectUserOrganisers,
  makeSelectHydratedEvents,
} from 'services/api/selectors';
import { EventSchedulingTypeEnum } from 'core/evt-enums';
import { notificationTitles } from 'commonMessages';
import messages from 'components/OpenBookingsForm/messages';

import validate from './validation';

const makeRequestData = values => {
  const from = _.get(values, ['period', 'from'], null);
  const to = _.get(values, ['period', 'to'], null);
  const instancesList = _.get(values, 'instancesList', []);
  const amountList = _.get(values, 'amountList', []);
  const instances = _.reduce(
    instancesList,
    (acc, locationInstances) => {
      const sessions = _.get(locationInstances, 'sessions', []);
      if (_.isEmpty(sessions)) return acc;

      const locationId = _.toNumber(locationInstances.locationId);
      const amountByLocation = _.find(amountList, ['locationId', locationId]);
      const instancesArr = _.map(sessions, instanceId => {
        const instance = {
          id: instanceId,
        };

        return amountByLocation.amount
          ? { ...instance, capacity: _.toNumber(amountByLocation.amount) }
          : instance;
      });

      return [...acc, ...instancesArr];
    },
    [],
  );

  const reqData = {
    eventId: values.event,
    dateFrom: from ? moment(from).format('YYYY-MM-DD') : null,
    dateTo: to ? moment(to).format('YYYY-MM-DD') : null,
    instances,
  };

  return reqData;
};

const organiserIdSelector = (state, props) => props.organiserId;

const eventIdSelector = (state, props) => props.eventId;

const formValuesSelector = state => getFormValues('openBookings')(state);

const eventsByOrganiserIdSelector = createSelector(
  organiserIdSelector,
  makeSelectHydratedEvents(),
  (organiserId, events) => {
    const allEvents = _.filter(events, ['organiserId', organiserId]);

    return _.isEmpty(allEvents)
      ? []
      : _.filter(allEvents, event => !_.isNull(event.status));
  },
);

const currentEventSelector = createSelector(
  eventIdSelector,
  eventsByOrganiserIdSelector,
  (eventId, events) => {
    if (!eventId) return null;

    return _.find(events, ['id', eventId]);
  },
);

const currentLocationsSelector = createSelector(currentEventSelector, event =>
  _.get(event, 'locations', []),
);

const currentDecriptionLanguagesSelector = createSelector(
  currentEventSelector,
  event => {
    const description = _.get(event, 'description');

    return _.keys(description);
  },
);

const currentSchedulingTypeEnumSelector = createSelector(
  currentEventSelector,
  event => {
    const schedulingType = _.get(event, 'schedulingType', null);

    return schedulingType ? EventSchedulingTypeEnum.of(schedulingType) : null;
  },
);

const currentSessionsByLocationIdSelector = createSelector(
  currentEventSelector,
  event => {
    const instances = _.get(event, 'instances', []);

    return _.groupBy(instances, 'locationId');
  },
);

const allSessionsCheckedSelector = createSelector(
  formValuesSelector,
  currentSessionsByLocationIdSelector,
  (formValues, sessionsByLocation) => {
    const instancesListFormValues = _.get(formValues, 'instancesList', []);

    return _.every(sessionsByLocation, (instances, locationId) => {
      const sessionsFromForm = _.find(instancesListFormValues, [
        'locationId',
        locationId,
      ]);
      const instancesFromForm = _.get(sessionsFromForm, 'sessions', []);

      return instancesFromForm.length === instances.length;
    });
  },
);

function mapStateToProps(state, props) {
  const currentEvent = currentEventSelector(state, props);
  const currentLocations = currentLocationsSelector(state, props);
  const currentLanguages = currentDecriptionLanguagesSelector(state, props);
  const sessionsByLocation = currentSessionsByLocationIdSelector(state, props);
  return {
    organisers: makeSelectUserOrganisers()(state),
    events: eventsByOrganiserIdSelector(state, props),
    currentEvent,
    sessionsByLocation,
    schedulingTypeEnum: currentSchedulingTypeEnumSelector(state, props),
    allSessionsChecked: allSessionsCheckedSelector(state, props),
    initialValues: {
      organiser: organiserIdSelector(state, props),
      event: eventIdSelector(state, props),
      allSessions: allSessionsCheckedSelector(state, props),
      period: {
        from: null,
        to: null,
      },
      instancesList: currentEvent
        ? _.map(sessionsByLocation, (instances, locationId) => ({
            locationId,
            sessions: _.map(instances, 'id'),
          }))
        : [],
      amountList: currentLocations
        ? _.map(currentLocations, location => ({
            locationId: location.id,
            amount: null,
          }))
        : [],
      formsList: currentLanguages
        ? _.map(currentLanguages, language => ({
            language,
            form: null,
          }))
        : [],
    },
  };
}

function mapDispatchToProps(dispatch) {
  return {
    resetForm: () => dispatch(reset('openBookings')),
    changeInstancesList: value =>
      dispatch(change('openBookings', 'instancesList', value)),
    onSubmit: (values, d, props) => {
      const validationError = validate(values, props);
      if (validationError && Object.keys(validationError).length) {
        return Promise.reject(new SubmissionError(validationError));
      }

      const reqData = makeRequestData(values);

      dispatch(ticketConfigActions.generate(reqData)).then(resp => {
        if (resp.error) {
          return Promise.reject(
            new SubmissionError({
              error: _.get(resp, ['payload', 'name']),
              message: _.get(resp, ['payload', 'response', 'message']),
              debug: _.get(resp, ['payload', 'response', 'debug']),
              asyncError: true,
            }),
          );
        }
        return resp;
      });
    },
    onSubmitSuccess: (r, d, form) => {
      form.reset();
      _.delay(() => {
        dispatch(
          addNotification({
            title: <FormattedMessage {...notificationTitles.success} />,
            message: <FormattedMessage {...messages.ticketsGenerated} />,
            status: 'success',
            dismissible: true,
            dismissAfter: 6000,
          }),
        );
      }, 500);
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(OpenBookingsForm);
