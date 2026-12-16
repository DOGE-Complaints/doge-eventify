import React from 'react';
import EventsViewListOld from 'components/EventsViewListOld';
import EventsViewList from 'components/EventsViewList';
import {
  Container,
  Header,
  Sidebar,
  Content,
} from 'components/EventsViewLayout';
import Pagination from 'components/Pagination';
import EventsViewHeader from 'components/EventsViewHeader';
import EventsViewSidebar from 'components/EventsViewSidebar';
import { AgeCategoryEnum } from 'core/evt-enums';
import FeatureComingSoonModal from 'components/FeatureComingSoonModal';
import AutoHideStickyHeader from 'components/AutoHideStickyHeader';
import EventsViewMobileInputSearch from 'components/EventsViewMobileInputSearch';
import { CreateEventModal } from 'components/OrganiserWizard';
import EventsViewMap from 'components/EventsViewMap';

const DefaultHeader = props => (
  <AutoHideStickyHeader container={this}>
    <EventsViewHeader {...props} />
  </AutoHideStickyHeader>
);

export default {
  // default layout - show all
  layout: {
    header: {},
    sidebar: {},
  },
  filterComponents: {
    Header: DefaultHeader,
    MobileHeader: DefaultHeader,
    Sidebar: EventsViewSidebar,
  },
  // MainComponent: EventsViewListOld,
  // MobileMainComponent: EventsViewList,
  MainComponent: function Main() {
    return <div>MAIN</div>;
  },
  MobileMainComponent: function Main() {
    return <div>MOBILE MAIN</div>;
  },
};
