/**
 * EventsView Messages
 *
 * This contains all the text for the EventsView component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  metaTitle: {
    id: 'eventify.containers.EventsView.metaTitle',
    defaultMessage: 'Eventify - Search events',
  },
  metaDescription: {
    id: 'eventify.containers.EventsView.metaDescription',
    defaultMessage:
      'Eventify Life - Free search and promotion of any enriching activity in the most effective and user-centric way.',
  },
  emptyList: {
    id: 'eventify.containers.EventsView.emptyList',
    defaultMessage: 'Nothing is found for your search request',
  },
  firstDayPart: {
    id: 'eventify.containers.EventsView.firstDayPart',
    defaultMessage: 'Morning (before 12)',
  },
  middleDayPart: {
    id: 'eventify.containers.EventsView.middleDayPart',
    defaultMessage: 'Day (day 12-18)',
  },
  lastDayPart: {
    id: 'eventify.containers.EventsView.lastDayPart',
    defaultMessage: 'Evening (after 18)',
  },
});
