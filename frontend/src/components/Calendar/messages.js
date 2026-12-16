/**
 * Calendar Messages
 */

import { defineMessages } from 'react-intl';

export default defineMessages({
  selectLabel: {
    id: 'eventify.components.Calendar.selectLabel',
    defaultMessage: 'Select an exact event to see its own calendar',
  },
  selectPlaceholder: {
    id: 'eventify.components.Calendar.selectPlaceholder',
    defaultMessage: 'All events',
  },
  calendarLabel: {
    id: 'eventify.components.Calendar.calendarLabel',
    defaultMessage:
      'Or you may also define some criteria to filter among all events',
  },
  filterTagsAndMore: {
    id: 'eventify.components.Calendar.filterTagsAndMore',
    defaultMessage: 'and {count} more',
  },
  formatsAndMore: {
    id: 'eventify.components.Calendar.formatsAndMore',
    defaultMessage: '... and {count} more',
  },
});
