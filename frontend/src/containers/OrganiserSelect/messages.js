/**
 * OrganiserSelect Messages
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  modalTitle: {
    id: 'eventify.containers.OrganiserSelect.modalTitle',
    defaultMessage: 'Manage organiser accounts',
  },
  formNameFieldLabel: {
    id: 'eventify.containers.OrganiserSelect.formNameFieldLabel',
    defaultMessage: 'Account (organiser) name',
  },
  newOrganiserFieldPlaceholder: {
    id: 'eventify.containers.OrganiserSelect.newOrganiserFieldPlaceholder',
    defaultMessage: 'Your organisation (account) name',
  },
  deleteOrganiserAccount: {
    id: 'eventify.containers.OrganiserSelect.deleteOrganiserAccount',
    defaultMessage: 'Delete organiser account',
  },
  deleteOrganiserDialogText: {
    id: 'eventify.containers.OrganiserSelect.deleteOrganiserDialogText',
    defaultMessage:
      '<p>Are you sure you want to delete account?</p><p>Please note that:</p>',
  },
  willDeletePermanently: {
    id: 'eventify.containers.OrganiserSelect.willDeletePermanently',
    defaultMessage: 'Removing an account will delete it permanently',
  },
  eventsLinked: {
    id: 'eventify.containers.OrganiserSelect.eventsLinked',
    defaultMessage:
      'There are <a href={eventsLink} target="_blank">{totalEvents} events</a> in total linked to this account. <b>{publicEvents}</b> of them are published',
  },
  publicWebPage: {
    id: 'eventify.containers.OrganiserSelect.thisAccountHas',
    defaultMessage:
      'This account has a <a href={profileLink} target="_blank">public web page</a>',
  },
  useDifferentProfile: {
    id: 'eventify.containers.OrganiserSelect.useDifferentProfile',
    defaultMessage: 'Use different profile',
  },
  chooseYourOrganiserProfile: {
    id: 'eventify.containers.OrganiserSelect.chooseYourOrganiserProfile',
    defaultMessage: 'Choose your organiser profile',
  },
});
