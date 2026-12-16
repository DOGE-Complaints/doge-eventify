import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  learningCenter: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.learningCenter',
    defaultMessage: 'Learning center',
  },
  learningCenterDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.learningCenterDesc',
    defaultMessage:
      'You are part of the center with many regular and occasional classes.',
  },

  performingGroup: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.performingGroup',
    defaultMessage: 'Performing group',
  },
  performingGroupDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.performingGroupDesc',
    defaultMessage:
      'You are part of the theater troup or music group, orchestra etc. Your activities consist in performing to the audience.',
  },

  museum: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.museum',
    defaultMessage: 'Museum<br>Exhibition center',
  },
  museumDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.museumDesc',
    defaultMessage:
      'You represent a museum or an exhibition center with permanent and/or temporary arts collections.',
  },

  privateTutor: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.privateTutor',
    defaultMessage: 'Private tutor',
  },
  privateTutorDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.privateTutorDesc',
    defaultMessage: 'You give classes to individuals or groups.',
  },

  venueOwners: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.venueOwners',
    defaultMessage: 'Venue owners',
  },
  venueOwnersDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.venueOwnersDesc',
    defaultMessage:
      'You represent an organisation that rents location for classes or performances. You may also want to rent your private area for some occasional or regular cases for small events and activities.',
  },

  creativePerson: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.creativePerson',
    defaultMessage: 'Creative person',
  },
  creativePersonDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.creativePersonDesc',
    defaultMessage:
      'You are for example playing an instrument or drawing and looking for connections with other like-minded people or simply visibility. Or course your skillset can be anything else!',
  },

  meetupEnthusiast: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.meetupEnthusiast',
    defaultMessage: 'Meetup enthusiast',
  },
  meetupEnthusiastDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.meetupEnthusiastDesc',
    defaultMessage:
      'You like gathering people together around special topics and interests.',
  },

  consultant: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.consultant',
    defaultMessage: 'Consultant',
  },
  consultantDesc: {
    id: 'eventify.constants.OrganiserActivityTypeEnum.consultantDesc',
    defaultMessage: 'Consultant description.',
  },
});

// Enum class
class OrganiserActivityTypeEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }

  get descTranslate() {
    return messages[`${camelCase(this.name)}Desc`];
  }
}

OrganiserActivityTypeEnum.initEnum([
  'LEARNING_CENTER',
  'PERFORMING_GROUP',
  'MUSEUM',
  'PRIVATE_TUTOR',
  'VENUE_OWNERS',
  'CREATIVE_PERSON',
  'MEETUP_ENTHUSIAST',
  'CONSULTANT',
]);

export default OrganiserActivityTypeEnum;
