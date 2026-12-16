/**
 * UserEventsList Messages
 *
 * This contains all the text for the UserEventsList component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  linksModalTitle: {
    id: 'eventify.components.UserEventsList.linksModalTitle',
    defaultMessage: 'Get event links',
  },
  linksModalCaption: {
    id: 'eventify.components.UserEventsList.linksModalCaption',
    defaultMessage:
      'You can find links to other sessions from the calendar in one of the displayed pages',
  },
  successCopiedNotification: {
    id: 'eventify.components.UserEventsList.successCopiedNotification',
    defaultMessage:
      'Link has been successfully copied to your clipboard. You can paste it into your message or browser for example.',
  },
});
