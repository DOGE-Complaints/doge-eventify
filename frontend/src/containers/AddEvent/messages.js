/**
 * AddEvent Messages
 *
 * This contains all the text for the AddEvent component.
 */
import { defineMessages } from 'react-intl';

export default defineMessages({
  addEventMetaTitle: {
    id: 'eventify.containers.AddEvent.addEventMetaTitle',
    defaultMessage: 'Eventify - Adding new event',
  },
  editEventMetaTitle: {
    id: 'eventify.containers.AddEvent.editEventMetaTitle',
    defaultMessage: 'Eventify - Editing my event',
  },

  organiserSelectLabel: {
    id: 'eventify.containers.AddEvent.organiserSelectLabel',
    defaultMessage: 'Your organiser account',
  },
  noOrganisersPrompt: {
    id: 'eventify.containers.AddEvent.noOrganisersPrompt',
    defaultMessage:
      'In order to create your first event you need to indicate your organiser account name. Just type it here and click on the appeared "Create..." option or simply press "Enter" on your keyboard.',
  },
  noSelectedOrganiserPrompt: {
    id: 'eventify.containers.AddEvent.noSelectedOrganiserPrompt',
    defaultMessage:
      'Please choose one of your organiser accounts (or create a new one) in order to be able to create an event.',
  },
  whatTitle: {
    id: 'eventify.containers.AddEvent.whatTitle',
    defaultMessage: 'What',
  },
  eventTypeCheckboxLabel: {
    id: 'eventify.containers.AddEvent.eventTypeCheckboxLabel',
    defaultMessage: 'Please choose type of activity',
  },
  eventLanguagesLabel: {
    id: 'eventify.containers.AddEvent.eventLanguagesLabel',
    defaultMessage:
      'Languages in which visitors should speak or understand to be able to enjoy your event description',
  },
  eventLanguagesCheckboxLabel: {
    id: 'eventify.containers.AddEvent.eventLanguagesCheckboxLabel',
    defaultMessage: 'Does not matter',
  },
  eventContentLanguagesDesc: {
    id: 'eventify.containers.AddEvent.eventContentLanguagesDesc',
    defaultMessage:
      'You can specify title and description in different languages.',
  },
  eventContentLanguagesSelectLabel: {
    id: 'eventify.containers.AddEvent.eventContentLanguagesSelectLabel',
    defaultMessage: 'Languages to edit title and description',
  },
  eventTitleLabel: {
    id: 'eventify.containers.AddEvent.eventTitleLabel',
    defaultMessage: 'Title',
  },
  eventTitlePlaceholder: {
    id: 'eventify.containers.AddEvent.eventTitlePlaceholder',
    defaultMessage: 'Enter title',
  },
  eventDescriptionLabel: {
    id: 'eventify.containers.AddEvent.eventDescriptionLabel',
    defaultMessage: 'Description of the event',
  },
  eventDescriptionPlaceholder: {
    id: 'eventify.containers.AddEvent.eventDescriptionPlaceholder',
    defaultMessage:
      'Please describe the event itself. We don’t accept too generic description of the organisation',
  },
  tagsLabel: {
    id: 'eventify.containers.AddEvent.tagsLabel',
    defaultMessage:
      'Specify tags that describe the best way the contents of your event',
  },
  tagsExample: {
    id: 'eventify.containers.AddEvent.tagsExample',
    defaultMessage: 'Examples: music, jazz or pregnancy, relaxation',
  },
  tagsSelectPlaceholder: {
    id: 'eventify.containers.AddEvent.tagsSelectPlaceholder',
    defaultMessage: 'Select tags',
  },
  imagesLabel: {
    id: 'eventify.containers.AddEvent.imagesLabel',
    defaultMessage: 'Please upload pictures of event',
  },

  forWhomTitle: {
    id: 'eventify.containers.AddEvent.forWhomTitle',
    defaultMessage: 'For whom',
  },
  ageCategoriesLabel: {
    id: 'eventify.containers.AddEvent.ageCategoriesLabel',
    defaultMessage:
      'What are the visitors ages categories that might be interested in your event?',
  },
  ageCategoriesDesc: {
    id: 'eventify.containers.AddEvent.ageCategoriesDesc',
    defaultMessage:
      'It’s about people who are going to be real visitors, not about supporting adults',
  },
  adultPresenceLabel: {
    id: 'eventify.containers.AddEvent.adultPresenceLabel',
    defaultMessage: 'Adult presence is',
  },
  ageRestrictionsLabel: {
    id: 'eventify.containers.AddEvent.ageRestrictionsLabel',
    defaultMessage: 'Is there any special age restriction?',
  },

  whenTitle: {
    id: 'eventify.containers.AddEvent.whenTitle',
    defaultMessage: 'When',
  },
  schedulingTypeLabel: {
    id: 'eventify.containers.AddEvent.schedulingTypeLabel',
    defaultMessage: 'Scheduling type',
  },
  schedulingTypeSpecificDates: {
    id: 'eventify.containers.AddEvent.schedulingTypeSpecificDates',
    defaultMessage: 'Specific dates',
  },
  schedulingTypeRegular: {
    id: 'eventify.containers.AddEvent.schedulingTypeRegular',
    defaultMessage: 'Regular',
  },
  schedulingTypeExhibition: {
    id: 'eventify.containers.AddEvent.schedulingTypeExhibition',
    defaultMessage: 'Exhibition',
  },
  specificDatesPickerLabel: {
    id: 'eventify.containers.AddEvent.specificDatesPickerLabel',
    defaultMessage: 'Dates',
  },
  periodDatesPickerLabel: {
    id: 'eventify.containers.AddEvent.periodDatesPickerLabel',
    defaultMessage: 'Period (optional)',
  },
  datesPickerPlaceholder: {
    id: 'eventify.containers.AddEvent.datesPickerPlaceholder',
    defaultMessage: 'Select dates',
  },
  durationLabel: {
    id: 'eventify.containers.AddEvent.durationLabel',
    defaultMessage: 'Duration',
  },
  withoutEndDateCheckbox: {
    id: 'eventify.containers.AddEvent.withoutEndDateCheckbox',
    defaultMessage: 'Period doesn’t have end date',
  },
  withoutStartDateCheckbox: {
    id: 'eventify.containers.AddEvent.withoutStartDateCheckbox',
    defaultMessage: 'Period doesn’t have start date',
  },
  regularityRulesLabel: {
    id: 'eventify.containers.AddEvent.regularityRulesLabel',
    defaultMessage: 'Regularity rules',
  },
  selectedDaysLabel: {
    id: 'eventify.containers.AddEvent.selectedDaysLabel',
    defaultMessage: 'Selected days',
  },
  openingHoursLabel: {
    id: 'eventify.containers.AddEvent.openingHoursLabel',
    defaultMessage: 'Opening hours',
  },
  startTimeLabel: {
    id: 'eventify.containers.AddEvent.startTimeLabel',
    defaultMessage: 'Start time',
  },
  endTimeLabel: {
    id: 'eventify.containers.AddEvent.endTimeLabel',
    defaultMessage: 'End time',
  },
  timeFieldPlaceholder: {
    id: 'eventify.containers.AddEvent.timeFieldPlaceholder',
    defaultMessage: 'hh:mm',
  },
  holidaysBreaksCheckboxLabel: {
    id: 'eventify.containers.AddEvent.holidaysBreaksCheckboxLabel',
    defaultMessage: 'Holidays breaks',
  },
  specificDatesCheckboxLabel: {
    id: 'eventify.containers.AddEvent.specificDatesCheckboxLabel',
    defaultMessage:
      "Exceptions (special dates that don't match the standard scheduling, typically substitutions)",
  },
  whereTitle: {
    id: 'eventify.containers.AddEvent.whereTitle',
    defaultMessage: 'Where',
  },
  whereDescription: {
    id: 'eventify.containers.AddEvent.whereDescription',
    defaultMessage:
      'You you prefer to keep a privacy of you event’s exact location for our users convenience we ask you to specify the street or at least a post code with a country. You can add one or more locations',
  },
  placeSelectPlaceholder: {
    id: 'eventify.containers.AddEvent.placeSelectPlaceholder',
    defaultMessage: 'Search',
  },
  hasMultiLocationsCheckbox: {
    id: 'eventify.containers.AddEvent.hasMultiLocationsCheckbox',
    defaultMessage: 'Event has multiple locations',
  },
  locationDeleteModalText: {
    id: 'eventify.containers.AddEvent.locationDeleteModalText',
    defaultMessage: 'Are you sure that you want to delete {location}?',
  },
  locationDeleteModalConfirm: {
    id: 'eventify.containers.AddEvent.locationDeleteModalConfirm',
    defaultMessage: 'Yes, delete',
  },
  locationDeleteModalCancel: {
    id: 'eventify.containers.AddEvent.locationDeleteModalCancel',
    defaultMessage: 'No, keep',
  },
  locationsLabel: {
    id: 'eventify.containers.AddEvent.locationsLabel',
    defaultMessage: 'You can add <b>one or more</b> locations',
  },
  locationSearchFieldLabel: {
    id: 'eventify.containers.AddEvent.locationSearchFieldLabel',
    defaultMessage: 'Place or address',
  },
  noLocationsYet: {
    id: 'eventify.containers.AddEvent.noLocationsYet',
    defaultMessage: 'There are no locations yet',
  },
  locationCommentLabel: {
    id: 'eventify.containers.AddEvent.locationCommentLabel',
    defaultMessage: 'Please provide location comment if necessary',
  },
  moreThanOneLocationsAlert: {
    id: 'eventify.containers.AddEvent.moreThanOneLocationsAlert',
    defaultMessage:
      'You have selected for your event more than one location. Please select exact time sessions for each of those locations.',
  },

  howTitle: {
    id: 'eventify.containers.AddEvent.howTitle',
    defaultMessage: 'How',
  },
  urlsLabel: {
    id: 'eventify.containers.AddEvent.urlsLabel',
    defaultMessage: 'Select or add your web site and/or social network page',
  },
  contactsLabel: {
    id: 'eventify.containers.AddEvent.contactsLabel',
    defaultMessage: 'Contacts',
  },
  freeEventCheckbox: {
    id: 'eventify.containers.AddEvent.freeEventCheckbox',
    defaultMessage: 'Free event',
  },
  priceCategoryLabel: {
    id: 'eventify.containers.AddEvent.priceCategoryLabel',
    defaultMessage: 'Price category',
  },
  priceLabel: {
    id: 'eventify.containers.AddEvent.priceLabel',
    defaultMessage: 'Price',
  },
  currencyLabel: {
    id: 'eventify.containers.AddEvent.currencyLabel',
    defaultMessage: 'Currency',
  },
  pricePerLabel: {
    id: 'eventify.containers.AddEvent.pricePerLabel',
    defaultMessage: 'Per',
  },
  paymentOptionsLabel: {
    id: 'eventify.containers.AddEvent.paymentOptionsLabel',
    defaultMessage: 'Payment options (per location)',
  },
  contactInfoTextareaLabel: {
    id: 'eventify.containers.AddEvent.contactInfoTextareaLabel',
    defaultMessage: 'Contact information',
  },
  contactInfoTextareaPlaceholder: {
    id: 'eventify.containers.AddEvent.contactInfoTextareaPlaceholder',
    defaultMessage:
      'Put all the links, contact person names and their phone numbers and e-mails if applicable.',
  },
  pricingTextareaLabel: {
    id: 'eventify.containers.AddEvent.pricingTextareaLabel',
    defaultMessage: 'Pricing',
  },
  pricingTextareaPlaceholder: {
    id: 'eventify.containers.AddEvent.pricingTextareaPlaceholder',
    defaultMessage:
      'Provide complete information about all prices (for this event only) depending on their categories and periods of use.',
  },
  paymentTextareaLabel: {
    id: 'eventify.containers.AddEvent.paymentTextareaLabel',
    defaultMessage: 'Payment options',
  },
  paymentTextareaPlaceholder: {
    id: 'eventify.containers.AddEvent.paymentTextareaPlaceholder',
    defaultMessage:
      'Provide all types of payment and payment instructions. Example: online booking link and/or bank account number with comments rules.',
  },
  fromText: {
    id: 'eventify.containers.AddEvent.fromText',
    defaultMessage: 'From',
  },
  toText: {
    id: 'eventify.containers.AddEvent.toText',
    defaultMessage: 'To',
  },
  eventSentToReviewNotification: {
    id: 'eventify.containers.AddEvent.eventSentToReviewNotification',
    defaultMessage:
      'Your event is sent to review by Eventify Life team.<br>We will get in touch with you shortly.',
  },
  priceInstructionsHeading: {
    id: 'eventify.containers.AddEvent.priceInstructionsHeading',
    defaultMessage: 'Price instructions',
  },
  priceInstructionsMessage: {
    id: 'eventify.containers.AddEvent.priceInstructionsMessage',
    defaultMessage:
      'Each price should be linked to the concrete category (i.e. kids, students, standard). First you need to create your categories (that can be used across all events for the account that you selected on the top of the page). Examples of such categories are: kids, students, adults, seniors. If you have unique price for all tickets, then for instance just create a single category called "Everyone". In order to actually add each price don’t forget to click on the «Add» button.',
  },
  priceRelatedCommentsLabel: {
    id: 'eventify.containers.AddEvent.priceRelatedCommentsLabel',
    defaultMessage: 'Price related comments',
  },
  priceRelatedCommentsPlaceholder: {
    id: 'eventify.containers.AddEvent.priceRelatedCommentsPlaceholder',
    defaultMessage:
      'Here you can explain any additional details about the price and payments in general (i.e. “drinks are not included”, bonuses and refunds details et.c).',
  },
  signupUrlTextareaLabel: {
    id: 'eventify.containers.AddEvent.signupUrlTextareaLabel',
    defaultMessage: 'Sign-up or ticketing link',
  },
  signupUrlPlaceholder: {
    id: 'eventify.containers.AddEvent.signupUrlPlaceholder',
    defaultMessage:
      'Link to your existing online registration and payment (if applicable)',
  },

  titleBalloonContent: {
    id: 'eventify.containers.AddEvent.titleBalloonContent',
    defaultMessage:
      'The title of your event must not contain any information about dates, prices, locations, etc. There are special fields to fill in these details.<br>Please refrain from using too many punctuation marks in the title (such as !!!!!! and ???). Interested people will still see your event.<br>Do not use uppercase except for the first letter of a word, or abbreviations.<br>Using blasphemous or obscene language is not allowed.',
  },
  descriptionBalloonContentBeforeIcons: {
    id: 'eventify.containers.AddEvent.descriptionBalloonContentBeforeIcons',
    defaultMessage: 'The description must not contain any',
  },
  descriptionBalloonContentIconOne: {
    id: 'eventify.containers.AddEvent.descriptionBalloonContentIconOne',
    defaultMessage: '{noDatesIcon} dates',
  },
  descriptionBalloonContentIconTwo: {
    id: 'eventify.containers.AddEvent.descriptionBalloonContentIconTwo',
    defaultMessage: '{noPaymentsIcon} payments',
  },
  descriptionBalloonContentIconThree: {
    id: 'eventify.containers.AddEvent.descriptionBalloonContentIconThree',
    defaultMessage: '{noLocationsIcon} locations',
  },
  descriptionBalloonContentIconFour: {
    id: 'eventify.containers.AddEvent.descriptionBalloonContentIconFour',
    defaultMessage: '{noContactsIcon} contact info',
  },
  descriptionBalloonContentAfterIcons: {
    id: 'eventify.containers.AddEvent.descriptionBalloonContentAfterIcons',
    defaultMessage:
      'There are special fields to fill in these details.<br>The description must be complete enough so that your potential visitors do not have any extra questions about the content of the event.',
  },
  tagsBalloonContent: {
    id: 'eventify.containers.AddEvent.tagsBalloonContent',
    defaultMessage:
      'Each event must have a proper combination of tags, which will help users to understand what the event is about at a glance without reading the description.<br>Tags shouldn’t contain proper nouns, such as names of individual persons, places/locations or organizations.<br>Tags must not be written with slang and diminutives.<br>Tags must not contain any information about age categories, event formats, languages and times of day. There are special fields for this type of information.',
  },
  imagesBalloonContent: {
    id: 'eventify.containers.AddEvent.imagesBalloonContent',
    defaultMessage:
      'Images you upload for the event must be clear, and cannot be blurry or of low quality.<br>Images must not be vulgar or sordid, nor provoke disgust.<br>Try to avoid text information on the cover image except your logotype or something necessary. All practical information will be properly displayed to make it easy to understand without showing text on the image.',
  },
  locationValidationError: {
    id: 'eventify.containers.AddEvent.locationValidationError',
    defaultMessage:
      'Please choose a location of your event in the WHERE section',
  },
  multipleLocationsSessionsValidationError: {
    id: 'eventify.containers.AddEvent.multipleLocationsSessionsValidationError',
    defaultMessage:
      'You have defined more that one location for your event.<br>Please select time sessions for each of them in the WHERE section.',
  },

  importantChangesNotification: {
    id: 'eventify.containers.AddEvent.importantChangesNotification',
    defaultMessage:
      'You have made important changes and need to go again though the approval process.',
  },
  locationDialogAddressOrPlaceRequiredError: {
    id:
      'eventify.containers.AddEvent.locationDialogAddressOrPlaceRequiredError',
    defaultMessage:
      'Please choose if you would like to use the address as you typed it or a specific place.',
  },
  ok: {
    id: 'eventify.containers.AddEvent.ok',
    defaultMessage: 'OK',
  },

  sendToReviewDialogDescPart1: {
    id: 'eventify.containers.AddEvent.sendToReviewDialogDescPart1',
    defaultMessage:
      "We understand that you're used to put all the details in the description. But in our platform we prefer not to have it duplicated and display your audience information in an easy to process and clean way.",
  },
  sendToReviewDialogDescPart2: {
    id: 'eventify.containers.AddEvent.sendToReviewDialogDescPart2',
    defaultMessage:
      'Please check before submitting that you have removed from the description the following information:',
  },
  sendToReviewDialogList: {
    id: 'eventify.containers.AddEvent.sendToReviewDialogList',
    defaultMessage:
      'Dates|Location|Prices|Payment instructions|Age categories|Languages of the event',
  },
  sendToReviewDialogDescPart3: {
    id: 'eventify.containers.AddEvent.sendToReviewDialogDescPart3',
    defaultMessage: 'As you could see all these details are structured later.',
  },
  iWantToReviewMyDescription: {
    id: 'eventify.containers.AddEvent.iWantToReviewMyDescription',
    defaultMessage: 'I want to review my description',
  },
  everythingIsInOrder: {
    id: 'eventify.containers.AddEvent.everythingIsInOrder',
    defaultMessage: 'Everything is in order',
  },

  whatSectionLinkToManual: {
    id: 'eventify.containers.AddEvent.whatSectionLinkToManual',
    defaultMessage: 'www.what.section',
  },
  forWhomSectionLinkToManual: {
    id: 'eventify.containers.AddEvent.forWhomSectionLinkToManual',
    defaultMessage: 'www.forWhom.section',
  },
  whenSectionLinkToManual: {
    id: 'eventify.containers.AddEvent.whenSectionLinkToManual',
    defaultMessage: 'www.when.section',
  },
  whereSectionLinkToManual: {
    id: 'eventify.containers.AddEvent.whereSectionLinkToManual',
    defaultMessage: 'www.where.section',
  },
  howSectionLinkToManual: {
    id: 'eventify.containers.AddEvent.howSectionLinkToManual',
    defaultMessage: 'www.how.section',
  },
});
