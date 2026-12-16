import React from 'react';
import dynamic from 'next/dynamic';

import { Grid } from 'components/Grid';
import Link from 'containers/Link';
import './tables/components.scss';
import './filters/styles.scss';

// TODO: fix styles dynamic import
import '../../components/SortableTree/styles.scss';
import '../../components/SwitchLanguageBadge/styles.scss';
import '../../components/Spoiler/styles.scss';
import '../../components/Popover/styles.scss';

function AdminIndexRoute() {
  return (
    <Grid maxWidth={1416}>
      <Link to="/admin/events">Events</Link>
      <br />
      <Link to="/admin/organisers">Organisers</Link>
      <br />
      <Link to="/admin/places">Places</Link>
      <br />
      <Link to="/admin/tags">Tags</Link>
    </Grid>
  );
}

const routes = [
  {
    path: '/admin',
    view: 'root',
    component: AdminIndexRoute,
  },
  {
    path: '/admin/events',
    view: 'events',
    // component: Events,
    component: dynamic(import('./Events'), {
      ssr: false,
    }),
  },
  {
    path: '/admin/organisers',
    view: 'organisers',
    // component: Organisers,
    component: dynamic(import('./Organisers'), {
      ssr: false,
    }),
  },
  {
    path: '/admin/places',
    view: 'places',
    // component: PlacesAndAddresses,
    component: dynamic(import('./PlacesAndAddresses'), {
      ssr: false,
    }),
  },
  {
    path: '/admin/tags',
    view: 'tags',
    // component: Tags,
    component: dynamic(import('./Tags'), {
      ssr: false,
    }),
  },
];

export default routes;
