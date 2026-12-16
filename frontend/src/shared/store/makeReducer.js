import { combineReducers } from 'redux';
import { reducer as form } from 'redux-form';

import { routerReducer } from 'core/router';
import { responsiveReducer } from 'core/responsive';
import { notificationsReducer } from 'core/notifications';
import { modalProviderReducer } from 'containers/ModalProvider';
import mobileSidebarReducer from 'containers/MobileSidebar/reducer';
import eventsViewReducer from 'containers/EventsView/reducer';
import {
  userReducer,
  entitiesReducer,
  authReducer,
} from 'services/api/reducer';
import geolocationReducer from 'services/geolocation';
import intlReducer from 'services/intl';
import { authUIReducer } from 'containers/AuthUI';
import userLanguagesSelectReducer from 'containers/UserLanguagesSelectContainer/reducer';
import addEventReducer from 'containers/AddEvent/reducer';
import contentEditLangsReducer from 'containers/ContentEditLangs/reducer';
import organiserFollowReducer from 'containers/OrganiserFollowButton/reducer';
import { embeddedCalendarControlReducer } from 'containers/EmbeddedCalendarControlContainer';
import { UIFlagsReducer } from 'containers/UIFlags';
import { sitemapReducer } from 'containers/Sitemap';
import { ticketSettingsReducer } from 'containers/TicketSettings';

export default function makeReducer() {
  return combineReducers({
    responsive: responsiveReducer,
    notifications: notificationsReducer,
    embeddedCalendarControl: embeddedCalendarControlReducer,
    modalProvider: modalProviderReducer,
    eventsView: eventsViewReducer,
    auth: authReducer,
    user: userReducer,
    userLanguagesSelect: userLanguagesSelectReducer,
    entities: entitiesReducer,
    addEvent: addEventReducer,
    contentEditLangs: contentEditLangsReducer,
    authUI: authUIReducer,
    form,
    router: routerReducer,
    mobileSidebar: mobileSidebarReducer,
    organiserFollow: organiserFollowReducer,
    sitemap: sitemapReducer,
    UIFlags: UIFlagsReducer,
    intl: intlReducer,
    geolocation: geolocationReducer,
    ticketSettings: ticketSettingsReducer,
  });
}
