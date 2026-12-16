/*
 * CreateProfile Messages
 */
import { defineMessages } from 'react-intl';

export const formView = defineMessages({
  nameRequiredValidationError: {
    id:
      'eventify.components.OrganiserWizard.FormView.nameRequiredValidationError',
    defaultMessage: 'Name is required',
  },
  nameMinLenValidationError: {
    id:
      'eventify.components.OrganiserWizard.FormView.nameMinLenValidationError',
    defaultMessage: 'Please enter at least {minLength} characters',
  },
  submitButton: {
    id: 'eventify.components.OrganiserWizard.FormView.submitButton',
    defaultMessage: 'Create profile',
  },
  finishCreatingAccount: {
    id: 'eventify.components.OrganiserWizard.FormView.finishCreatingAccount',
    defaultMessage: 'Finish creating your account',
  },
  orCreateNewAccountWithDiffSetOfEvents: {
    id:
      'eventify.components.OrganiserWizard.FormView.orCreateNewAccountWithDiffSetOfEvents',
    defaultMessage: 'Or create a new account with a different set of events.',
  },
  createNewAccount: {
    id: 'eventify.components.OrganiserWizard.FormView.createNewAccount',
    defaultMessage: 'Create new account',
  },
  emailFieldCaption: {
    id: 'eventify.components.OrganiserWizard.FormView.emailFieldCaption',
    defaultMessage:
      'Please enter the e-mail to create your own user. You will be also able to connect other users to manage this page and related events:',
  },
  emailConfirmationFieldCaption: {
    id:
      'eventify.components.OrganiserWizard.FormView.emailConfirmationFieldCaption',
    defaultMessage:
      'You have received an e-mail with 4-digit code to {email}<br>Please enter it here:',
  },
  emailConfirmationCodeResended: {
    id:
      'eventify.components.OrganiserWizard.FormView.emailConfirmationCodeResended',
    defaultMessage:
      'You have received a new confirmation code. Please check your e-mail.',
  },
  createPasswordCaption: {
    id: 'eventify.components.OrganiserWizard.FormView.createPasswordCaption',
    defaultMessage: 'Please create your password:',
  },
  putPasswordCaption: {
    id: 'eventify.components.OrganiserWizard.FormView.putPasswordCaption',
    defaultMessage: 'Please put your password for {email}:',
  },
  termsAndConditions: {
    id: 'eventify.components.OrganiserWizard.termsAndConditions',
    defaultMessage:
      'By submitting I agree to the <a href={termsLink} target="_blank">terms</a> and <a href={privacyLink} target="_blank">privacy</a>',
  },
});

export const createProfile = defineMessages({
  title: {
    id: 'eventify.components.OrganiserWizard.createProfile.title',
    defaultMessage: 'Create profile page',
  },
  caption: {
    id: 'eventify.components.OrganiserWizard.createProfile.caption',
    defaultMessage:
      'We offer a <b>FREE</b> service providing you a simple, but informative web page without banners or any other distracting elements.',
  },
  featureGeneralInfo: {
    id: 'eventify.components.OrganiserWizard.createProfile.featureGeneralInfo',
    defaultMessage: 'General information about you',
  },
  featureGallery: {
    id: 'eventify.components.OrganiserWizard.createProfile.featureGallery',
    defaultMessage: 'Photo and video gallery',
  },
  featureCalendar: {
    id: 'eventify.components.OrganiserWizard.createProfile.featureCalendar',
    defaultMessage: 'Interactive calendar of your activities',
  },
  newOrganiserTitleFieldPlaceholder: {
    id:
      'eventify.components.OrganiserWizard.createProfile.newOrganiserTitleFieldPlaceholder',
    defaultMessage: 'Page name',
  },
  newOrganiserTitleFieldCaption: {
    id:
      'eventify.components.OrganiserWizard.createProfile.newOrganiserTitleFieldCaption',
    defaultMessage:
      'Please describe who about will this page be. You can enter the name of the person or organisation:',
  },
  organiserSelectboxCaption: {
    id:
      'eventify.components.OrganiserWizard.createProfile.organiserSelectboxCaption',
    defaultMessage:
      'Make ready your web page for the existing profile account (has in total <b>{eventsCount} events</b>, {pubEventsCount} are public)',
  },
  startEditingWebPage: {
    id: 'eventify.components.OrganiserWizard.createProfile.startEditingWebPage',
    defaultMessage: 'Start editing web page',
  },
});

export const createEvent = defineMessages({
  title: {
    id: 'eventify.components.OrganiserWizard.createEvent.title',
    defaultMessage: 'One step before you create your event',
  },
  caption: {
    id: 'eventify.components.OrganiserWizard.createEvent.caption',
    defaultMessage: 'Adding events to Eventify Life allows you to:',
  },
  featureSetupEvents: {
    id: 'eventify.components.OrganiserWizard.createEvent.featureSetupEvents',
    defaultMessage: 'Setup regular and standalone events',
  },
  featureCalendar: {
    id: 'eventify.components.OrganiserWizard.createEvent.featureCalendar',
    defaultMessage: 'Visualise them all inside a calendar',
  },
  featureEventPage: {
    id: 'eventify.components.OrganiserWizard.createEvent.featureEventPage',
    defaultMessage: 'Have a dedicated event page',
  },
  featureSearch: {
    id: 'eventify.components.OrganiserWizard.createEvent.featureSearch',
    defaultMessage: 'Be found via our efficient search',
  },
  newOrganiserTitleFieldPlaceholder: {
    id:
      'eventify.components.OrganiserWizard.createEvent.newOrganiserTitleFieldPlaceholder',
    defaultMessage: 'Public name of the events organiser',
  },
  newOrganiserTitleFieldCaption: {
    id:
      'eventify.components.OrganiserWizard.createEvent.newOrganiserTitleFieldCaption',
    defaultMessage:
      'If you’re organising any kind of activities you probably have a <b>public name</b> that identifies you as a brand for your audience.</br>If you’re an individual, just put the name that you use to present yourself:',
  },
  organiserSelectboxCaption: {
    id:
      'eventify.components.OrganiserWizard.createEvent.organiserSelectboxCaption',
    defaultMessage:
      '<p>You have an access to multiple organiser accounts.</p><p>Which one is representing the organiser of your event?</p>',
  },
  startDescribingYourEvent: {
    id:
      'eventify.components.OrganiserWizard.createEvent.startDescribingYourEvent',
    defaultMessage: 'Start describing your event',
  },
  chooseAmongExistingAccounts: {
    id:
      'eventify.components.OrganiserWizard.createEvent.chooseAmongExistingAccounts',
    defaultMessage: 'Choose among existing accounts you’re linked to',
  },
  pleaseSelectAccount: {
    id: 'eventify.components.OrganiserWizard.createEvent.pleaseSelectAccount',
    defaultMessage: 'Please select an organiser account for your event',
  },
});

export const profileCreatedView = defineMessages({
  title: {
    id: 'eventify.components.OrganiserWizard.ProfileCreatedView.title',
    defaultMessage: 'Profile account successfully created!',
  },
  caption: {
    id: 'eventify.components.OrganiserWizard.ProfileCreatedView.caption',
    defaultMessage:
      '<p>Now you can make ready your new web page.</p><p>Describe your events and an interactive calendar will also appear on your page.</p>',
  },
});

export const profileCreatedModal = defineMessages({
  title: {
    id: 'eventify.components.OrganiserWizard.ProfileCreatedModal.title',
    defaultMessage: 'Profile account successfully created!',
  },
  caption: {
    id: 'eventify.components.OrganiserWizard.ProfileCreatedModal.caption',
    defaultMessage: 'You can now start adding events.',
  },
});

export const wrongAfficheId = defineMessages({
  caption: {
    id: 'eventify.components.OrganiserWizard.wrongAfficheId.caption',
    defaultMessage:
      'You have provided a wrong Affiche code in the link. Your account will not be linked to any website. You may still change it later and safely proceed now.',
  },
  buttonLabel: {
    id: 'eventify.components.OrganiserWizard.wrongAfficheId.buttonLabel',
    defaultMessage: 'Proceed profile creation',
  },
});
