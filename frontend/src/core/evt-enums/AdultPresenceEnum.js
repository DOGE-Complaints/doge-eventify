import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  mandatory: {
    id: 'eventify.constants.AdultPresenceEnum.mandatory',
    defaultMessage: 'Mandatory',
  },
  optional: {
    id: 'eventify.constants.AdultPresenceEnum.optional',
    defaultMessage: 'Optional',
  },
  notAllowed: {
    id: 'eventify.constants.AdultPresenceEnum.notAllowed',
    defaultMessage: 'Not allowed',
  },
});

// Enum class
class AdultPresenceEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

AdultPresenceEnum.initEnum(['MANDATORY', 'OPTIONAL', 'NOT_ALLOWED']);

export default AdultPresenceEnum;
