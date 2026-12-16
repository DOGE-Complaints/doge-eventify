/**
 * CalendarPayment Messages
 *
 * This contains all the text for the CalendarPayment component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  header: {
    id: 'eventify.components.CalendarPayment.header',
    defaultMessage: 'Eventify calendar payment',
  },
  description: {
    id: 'eventify.components.CalendarPayment.description',
    defaultMessage:
      'Price is <mark>€15</mark>/month. If you pay for <b>1 year</b> you get <b>2 months for free!</b>',
  },
  save: {
    id: 'eventify.components.CalendarPayment.save',
    defaultMessage: 'Save',
  },
  validUntil: {
    id: 'eventify.components.CalendarPayment.validUntil',
    defaultMessage: 'Valid until',
  },

  myOrganisationLocation: {
    id: 'eventify.components.CalendarPayment.myOrganisationLocation',
    defaultMessage: 'My organisation location',
  },
  locationDesc: {
    id: 'eventify.components.CalendarPayment.locationDesc',
    defaultMessage:
      'You will be redirected to a better suitable payment gate if you select where your organisation or freelance account is registered.',
  },
  registredInEurope: {
    id: 'eventify.components.CalendarPayment.registredInEurope',
    defaultMessage: 'Registred in Europe',
  },
  registredInRussia: {
    id: 'eventify.components.CalendarPayment.registredInRussia',
    defaultMessage: 'Registred in Russia',
  },
  pay: {
    id: 'eventify.components.CalendarPayment.pay',
    defaultMessage: 'Pay',
  },
});
