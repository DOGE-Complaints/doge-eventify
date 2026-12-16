/**
 * SelectEventsDialog Messages
 *
 * This contains all the text for the SelectEventsDialog component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  header: {
    id: 'eventify.components.SelectEventsDialog.header',
    defaultMessage: 'Select events',
  },
  selectedEventsIfOne: {
    id: 'eventify.components.SelectEventsDialog.selectedEventsIfOne',
    defaultMessage: 'Selected: {number} event',
  },
  selectedEventsIfMany: {
    id: 'eventify.components.SelectEventsDialog.selectedEventsIfMany',
    defaultMessage: 'Selected: {number} events',
  },
});
