import React from 'react';
import { FormattedMessage } from 'react-intl';
import moment from 'moment';

import Translate from 'containers/Translate';
import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';
import { words, phrases } from 'commonMessages';

import messages from '../messages';
import {
  LocationRenderer,
  CapacityRenderer,
  RegistrationFormsRenderer,
  StatusRenderer,
} from './components';

export const event = {
  id: 'event',
  label: <FormattedMessage {...words.event} />,
  selector: o => ({
    to: `/edit-event/${o.eventId}`,
    children: o.eventTitle ? <Translate value={o.eventTitle} /> : '',
  }),
  sortingId: 'eventId',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1.2,
  },
  styles: {
    flexGrow: 1.2,
  },
  component: 'CellLinkRenderer',
};

export const dateAndTime = {
  id: 'dateAndTime',
  label: <FormattedMessage {...phrases.dateAndTime} />,
  selector: o => ({
    date: o.date,
    startsAt: o.startsAt,
    duration: o.duration,
  }),
  sortingId: 'date',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1.2,
  },
  styles: {
    flexGrow: 1.2,
  },
  component: ({ value }) => (
    <span>{`${moment(value.date, 'YYYY-MM-DD').format(
      'DD MMMM YYYY',
    )} ${timeRangeByStartAndDuration(value.startsAt, value.duration)}`}</span>
  ),
};

export const location = {
  id: 'location',
  label: <FormattedMessage {...words.location} />,
  selector: 'location',
  sortingId: 'locationId',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1,
  },
  styles: {
    flexGrow: 1,
  },
  component: LocationRenderer,
};

export const organiser = {
  id: 'organiser',
  label: <FormattedMessage {...words.organiser} />,
  selector: o => ({
    to: `/edit-organiser/${o.organiserId}`,
    children: o.organiserTitle ? (
      <Translate value={o.organiserTitle} />
    ) : (
      'noTitle'
    ),
  }),
  sortingId: 'organiserId',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.8,
  },
  styles: {
    flexGrow: 0.8,
  },
  component: 'CellLinkRenderer',
};

export const capacity = {
  id: 'capacity',
  label: <FormattedMessage {...messages.bookingsCapacity} />,
  selector: o => ({ capacity: o.capacity, freeSpots: o.freeSpots }),
  sortingId: 'capacity',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1,
  },
  styles: {
    flexGrow: 1,
  },
  component: CapacityRenderer,
};

export const registrationForms = {
  id: 'registrationForms',
  label: <FormattedMessage {...messages.registrationForms} />,
  selector: o => ({ form: o.id }), // Temp!
  sortingId: 'id',
  extraData: {},
  sortable: false,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.8,
  },
  styles: {
    flexGrow: 0.8,
  },
  component: RegistrationFormsRenderer,
};

export const status = {
  id: 'status',
  label: <FormattedMessage {...words.status} />,
  selector: o => ({ id: o.id, status: o.enabled }),
  sortingId: 'enabled',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.3,
  },
  styles: {
    flexGrow: 0.3,
  },
  component: StatusRenderer,
};

export const columns = [
  event,
  dateAndTime,
  location,
  organiser,
  capacity,
  registrationForms,
  status,
];

const statusValues = {
  active: {
    label: words.active,
    filterValue: true,
  },
  paused: {
    label: words.paused,
    filterValue: false,
  },
};

const selectboxValues = {
  event: {
    labelSelector: o => o.title,
  },
  organiser: {
    labelSelector: o => (o.title ? <Translate value={o.title} /> : 'No title'),
    endpoint: 'organiserViews',
  },
  location: {
    labelSelector: o => (o.place ? `${o.place}, ${o.address}` : o.address),
  },
};

export { statusValues, selectboxValues };
