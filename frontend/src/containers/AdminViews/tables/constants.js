import React from 'react';
import moment from 'moment';
import _ from 'lodash';

import Translate from 'containers/Translate';
import Icon from 'components/Icon';
import ReviewStatusBadge from 'components/ReviewStatusBadge';
import {
  UsersRenderer,
  PlacesRenderer,
  AddressRenderer,
  OrganisersRenderer,
  PlacesInAddressRenderer,
} from './components';

export const title = {
  id: 'title',
  label: 'Title',
  selector: o => ({
    to: `/edit-event/${o.id}`,
    children: o.title ? <Translate value={o.title} /> : '',
  }),
  sortingId: 'title',
  extraData: {},
  sortable: false,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1.2,
  },
  styles: {
    flexGrow: 1.2,
  },
  component: 'CellLinkRenderer',
};

export const langs = {
  id: 'langs',
  label: 'Langs',
  selector: 'languages',
  sortingId: 'languages',
  extraData: {},
  sortable: false,
  sortFunc: 'length',
  headerStyles: {
    flexGrow: 0.3,
  },
  styles: {
    flexGrow: 0.3,
  },
  component: 'CellArrayRenderer',
};

export const organiser = {
  id: 'organiser',
  label: 'Organiser',
  selector: o => o.organiser.title,
  sortingId: 'organiser.name',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.5,
  },
  styles: {
    flexGrow: 0.5,
  },
  component: ({ value }) =>
    _.isObject(value) ? <Translate value={value} /> : null,
};

export const createdBy = {
  id: 'createdBy',
  label: 'Created by',
  selector: o => o.creator.email,
  sortingId: 'creator.name',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.7,
  },
  styles: {
    flexGrow: 0.7,
  },
  component: 'string',
};

export const publishedBy = {
  id: 'publihedBy',
  label: 'Published by',
  selector: o => (o.statusChanger ? o.statusChanger.email : null),
  sortingId: 'statusChangedBy',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.7,
  },
  styles: {
    flexGrow: 0.7,
  },
  component: 'string',
};

export const createdAtEvents = {
  id: 'createdAt',
  label: 'Created at',
  selector: 'createdAt',
  sortingId: 'createdAt',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.4,
  },
  styles: {
    flexGrow: 0.4,
  },
  component: ({ value }) => {
    const parsedDate = moment(value, 'YYYY-MM-DD');
    return <span>{parsedDate.format('DD-MM-YYYY')}</span>;
  },
};

export const createdAtOrganisers = {
  id: 'createdAt',
  label: 'Created at',
  selector: 'createdAt',
  sortingId: 'createdAt',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.6,
  },
  styles: {
    flexGrow: 0.6,
  },
  component: ({ value }) => {
    const parsedDate = moment(value);
    return <span>{parsedDate.format('DD-MM-YYYY hh:mm')}</span>;
  },
};

export const createdAtPlaces = {
  id: 'createdAt',
  label: 'Created at',
  selector: 'createdAt',
  sortingId: 'createdAt',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.4,
  },
  styles: {
    flexGrow: 0.4,
  },
  component: ({ value }) => {
    const parsedDate = moment(value);
    return <span>{parsedDate.format('DD-MM-YYYY hh:mm')}</span>;
  },
};

export const status = {
  id: 'status',
  label: 'Status',
  selector: o => ({
    status: o.status,
    published: o.published,
  }),
  sortingId: 'status',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.4,
  },
  styles: {
    flexGrow: 0.4,
  },
  component: o => (
    <ReviewStatusBadge published={o.value.published} status={o.value.status} />
  ),
};

export const publishedStatus = {
  id: 'publishedStatus',
  label: 'Status',
  selector: o => o.published,
  sortingId: 'published',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.2,
  },
  styles: {
    flexGrow: 0.2,
  },
  component: ({ value }) =>
    value ? (
      <Icon
        style={{ marginLeft: '15px' }}
        name="check-circle"
        color="green"
        fontSize="16px"
      />
    ) : null,
};

export const id = {
  id: 'id',
  label: 'ID',
  selector: 'id',
  sortingId: 'id',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.1,
  },
  styles: {
    flexGrow: 0.1,
  },
  component: 'string',
};

export const organiserName = {
  id: 'organiserName',
  label: 'Organiser name',
  selector: o => ({
    to: `/edit-organiser/${o.id}`,
    children: o.title ? <Translate value={o.title} /> : '',
  }),
  sortingId: 'title',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1.3,
  },
  styles: {
    flexGrow: 1.3,
  },
  component: 'CellLinkRenderer',
};

export const alias = {
  id: 'alias',
  label: 'Alias',
  selector: o =>
    o.published ? { to: `/${o.alias}`, children: o.alias } : { value: o.alias },
  sortingId: 'alias',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1,
  },
  styles: {
    flexGrow: 1,
  },
  component: 'CellLinkRenderer',
};

export const users = {
  id: 'users',
  label: 'Users',
  selector: o => ({ users: o.users, creator: o.creator }),
  sortingId: 'users',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1,
  },
  styles: {
    flexGrow: 1,
  },
  component: UsersRenderer,
};

export const events = {
  id: 'events',
  label: 'Events',
  selector: o =>
    o.eventsCount !== 0
      ? { to: `/my-events/${o.id}`, children: o.eventsCount }
      : {},
  sortingId: 'eventsCount',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.2,
  },
  styles: {
    flexGrow: 0.2,
    textAlign: 'center',
  },
  component: 'CellLinkRenderer',
};

export const place = {
  id: 'place',
  label: 'Place',
  selector: o => ({ id: o.id, title: o.title }),
  sortingId: 'title',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1,
  },
  styles: {
    flexGrow: 1,
  },
  component: PlacesRenderer,
};

export const address = {
  id: 'address',
  label: 'Address',
  selector: o => ({ address: o.address, point: o.point }),
  sortingId: 'address',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 1,
  },
  styles: {
    flexGrow: 1,
  },
  component: AddressRenderer,
};

export const organisers = {
  id: 'organisers',
  label: 'Organisers',
  selector: o => o.organisers,
  sortingId: 'organisers',
  extraData: {},
  sortable: false,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.8,
  },
  styles: {
    flexGrow: 0.8,
  },
  component: OrganisersRenderer,
};

export const placesInAddress = {
  id: 'placesInAddress',
  label: 'Place',
  selector: o => o.places,
  sortingId: 'place',
  extraData: {},
  sortable: true,
  sortFunc: 'default',
  headerStyles: {
    flexGrow: 0.8,
  },
  styles: {
    flexGrow: 0.8,
  },
  component: PlacesInAddressRenderer,
};

export const eventsColumns = [
  title,
  langs,
  organiser,
  createdBy,
  createdAtEvents,
  status,
];

export const organisersColumns = [
  id,
  organiserName,
  alias,
  users,
  events,
  langs,
  createdAtOrganisers,
  status,
];

export const placesColumns = [
  id,
  place,
  address,
  organisers,
  createdAtPlaces,
  createdBy,
  publishedBy,
  publishedStatus,
];

export const addressesColumns = [id, address, placesInAddress, organisers];
