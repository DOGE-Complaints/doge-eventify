/**
 * Payment options select and form messages
 */

import { defineMessages } from 'react-intl';

export default defineMessages({
  editFormModalTitle: {
    id: 'eventify.containers.PaymentOptions.editFormModalTitle',
    defaultMessage: 'Edit payment option',
  },
  editFormTitleLabel: {
    id: 'eventify.containers.PaymentOptions.editFormTitleLabel',
    defaultMessage: 'Title',
  },
  editFormTitlePlaceholder: {
    id: 'eventify.containers.PaymentOptions.editFormTitlePlaceholder',
    defaultMessage:
      'Example: bank transfer, online booking, at the entrance etc.',
  },
  editFormMethodLabel: {
    id: 'eventify.containers.PaymentOptions.editFormMethodLabel',
    defaultMessage: 'Payment method',
  },
  editFormInstructionsLabel: {
    id: 'eventify.containers.PaymentOptions.editFormInstructionsLabel',
    defaultMessage: 'Payment instructions',
  },
  editFormInstructionsPlaceholder: {
    id: 'eventify.containers.PaymentOptions.editFormInstructionsPlaceholder',
    defaultMessage:
      'Put all the details required to communicate in order to process this payment option. Example: account number with communication structure or a link to external web site to purchase tickets.',
  },
  editFormInstructionsPlaceholderBankCard: {
    id:
      'eventify.containers.PaymentOptions.editFormInstructionsPlaceholderBankCard',
    defaultMessage:
      'Please define card types that are accepted to pay at door.',
  },
  editFormInstructionsPlaceholderBankTransfer: {
    id:
      'eventify.containers.PaymentOptions.editFormInstructionsPlaceholderBankTransfer',
    defaultMessage:
      'Please specify exact instructions for the bank transfer. For example: account credentials, comments structure, recipient etc.',
  },
  editFormInstructionsPlaceholderOnlinePayment: {
    id:
      'eventify.containers.PaymentOptions.editFormInstructionsPlaceholderOnlinePayment',
    defaultMessage:
      'If applicable any additional comment apart from the link to the actual payment.',
  },
  editFormInstructionsPlaceholderCash: {
    id:
      'eventify.containers.PaymentOptions.editFormInstructionsPlaceholderCash',
    defaultMessage: 'This is a placeholder for cash payment option!',
  },
  editFormBookingLinkPlaceholder: {
    id: 'eventify.containers.PaymentOptions.editFormBookingLinkPlaceholder',
    defaultMessage:
      'Exact link to the page where your visitors can buy tickets.',
  },
});
