/**
 * EmbeddedCalendar Messages
 *
 * This contains all the text for the EmbeddedCalendar component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  prompt: {
    id: 'eventify.containers.EmbeddedCalendar.prompt',
    defaultMessage: 'You can embed event calender into your existing web-site.',
  },

  embeddedCalendar: {
    id: 'eventify.containers.EmbeddedCalendar.embeddedCalendar',
    defaultMessage: 'Embedded calendar',
  },

  firstTimeDescPart1: {
    id: 'eventify.containers.EmbeddedCalendar.firstTimeDescPart1',
    defaultMessage:
      'You can insert a <b>calendar</b> with your <b>events</b> into your <b>existing web-site</b>. The price for this service is 3 eur/month. ',
  },
  firstTimeDescPart2: {
    id: 'eventify.containers.EmbeddedCalendar.firstTimeDescPart2',
    defaultMessage:
      'Trial period is <b>3 months</b>. Do you want to activate it?',
  },
  firstTimeDescPart3: {
    id: 'eventify.containers.EmbeddedCalendar.firstTimeDescPart3',
    defaultMessage:
      'We will ask you to <b>pay only after your trial period</b> in case if you want to keep using this service.',
  },

  yesActivate: {
    id: 'eventify.containers.EmbeddedCalendar.yesActivate',
    defaultMessage: 'Yes, activate',
  },
  noThankYou: {
    id: 'eventify.containers.EmbeddedCalendar.noThankYou',
    defaultMessage: 'No, thank you',
  },

  existedCalendarDescPart1: {
    id: 'eventify.containers.EmbeddedCalendar.existedCalendarDescPart1',
    defaultMessage: 'Here is a link to your calendar.',
  },
  existedCalendarDescPart2: {
    id: 'eventify.containers.EmbeddedCalendar.existedCalendarDescPart2',
    defaultMessage: 'Your trial period starts today: {date}',
  },
  existedCalendarDescPart3: {
    id: 'eventify.containers.EmbeddedCalendar.existedCalendarDescPart3',
    defaultMessage:
      'You may deactivate it if you need to postpone the technical integration.',
  },
  existedCalendarDescPart4: {
    id: 'eventify.containers.EmbeddedCalendar.existedCalendarDescPart4',
    defaultMessage:
      'Please contact us in case if you need help embedding it into your web site.',
  },

  linkCopiedNotification: {
    id: 'eventify.containers.EmbeddedCalendar.linkCopiedNotification',
    defaultMessage:
      'The link to your calendar has been copied to the clipboard',
  },

  myCalendar: {
    id: 'eventify.containers.EmbeddedCalendar.myCalendar',
    defaultMessage: 'My calendar',
  },
  myCalendarDescPart1: {
    id: 'eventify.containers.EmbeddedCalendar.myCalendarDescPart1',
    defaultMessage:
      'Here is the link to your calendar that you can embedd into your existing web site:',
  },
  myCalendarDescPart2Variant1: {
    id: 'eventify.containers.EmbeddedCalendar.myCalendarDescPart2Vartiant1',
    defaultMessage: 'Your trial period ends on:  {dateUntil}',
  },
  myCalendarDescPart2Variant2: {
    id: 'eventify.containers.EmbeddedCalendar.myCalendarDescPart2Vartiant2',
    defaultMessage:
      'You have left {daysLeft}. The counter will start once you re-activate your calendar.',
  },
  deactivateCalendar: {
    id: 'eventify.containers.EmbeddedCalendar.deactivateCalendar',
    defaultMessage: 'Deactivate calendar',
  },
  activateCalendar: {
    id: 'eventify.containers.EmbeddedCalendar.activateCalendar',
    defaultMessage: 'Activate calendar',
  },
  embedToSocial: {
    id: 'eventify.containers.EmbeddedCalendar.embedInSocial',
    defaultMessage: 'You can also embed your calendar to',
  },
});
