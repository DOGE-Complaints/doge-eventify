import NotificationsProvider from './Provider';
import notificationsReducer from './reducer';
import {
  addNotification,
  updateNotification,
  removeNotification,
} from './actions';
import { events as notificationsEvents } from './events';
import { notificationsSelector } from './selectors';
import withNotifications from './withNotifications';

export {
  NotificationsProvider,
  notificationsReducer,
  addNotification,
  updateNotification,
  removeNotification,
  notificationsEvents,
  notificationsSelector,
  withNotifications,
};
