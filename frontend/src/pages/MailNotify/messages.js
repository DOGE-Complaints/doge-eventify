/**
 * MailNotify Messages
 *
 * This contains all the text for the MailNotify component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  headerNotify: {
    id: 'eventify.components.MailNotify.headerNotify',
    defaultMessage: 'Notify your followers about your events',
  },
  metaTitle: {
    id: 'eventify.components.MailNotify.metaTitle',
    defaultMessage: 'Eventify - Notify my followers',
  },

  descPart1: {
    id: 'eventify.components.MailNotify.descPart1',
    defaultMessage:
      'You can send a nicely designed e-mail to all your followers (you have <b>{followers}</b>) with an invitation to see the details of your event(s). ',
  },
  descPart2: {
    id: 'eventify.components.MailNotify.descPart2',
    defaultMessage:
      "Recipients of this e-mail will understand your offer better when it is professionally designed. And it won't be lost in your social network newsfeed!",
  },

  howToBringLink: {
    id: 'eventify.components.MailNotify.howToBringLink',
    defaultMessage: 'How to bring your followers',
  },

  selectedEvents: {
    id: 'eventify.components.MailNotify.selectedEvents',
    defaultMessage: 'Selected events',
  },

  selectEvents: {
    id: 'eventify.components.MailNotify.selectEvents',
    defaultMessage: 'Select events',
  },

  sendMessageToFollowers: {
    id: 'eventify.components.MailNotify.sendMessageToFollowers',
    defaultMessage: 'Send message to all followers',
  },
  textInputPlaceholder: {
    id: 'eventify.components.MailNotify.textInputPlaceholder',
    defaultMessage:
      'Please note, there is no need to enter information about event details (price, contacts, etc.)',
  },

  frozenFunctionality: {
    id: 'eventify.components.MailNotify.frozenFunctionality',
    defaultMessage:
      'E-mails sending functionality is frozen because you don’t have followers.',
  },
  validationError: {
    id: 'eventify.components.MailNotify.validationError',
    defaultMessage:
      'Your e-mail should contain at least one event or a text message. Otherwise you would be sending an empty e-mail.',
  },
});
