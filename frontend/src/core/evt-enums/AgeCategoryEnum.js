import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  baby: {
    id: 'eventify.constants.AgeCategoryEnum.baby',
    defaultMessage: 'Baby',
  },
  babyNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.babyNumeric',
    defaultMessage: '1+',
  },

  toddler: {
    id: 'eventify.constants.AgeCategoryEnum.toddler',
    defaultMessage: 'Toddler',
  },
  toddlerNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.toddlerNumeric',
    defaultMessage: '5+',
  },

  primary: {
    id: 'eventify.constants.AgeCategoryEnum.primary',
    defaultMessage: 'Primary',
  },
  primaryNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.primaryNumeric',
    defaultMessage: '7+',
  },

  teen: {
    id: 'eventify.constants.AgeCategoryEnum.teen',
    defaultMessage: 'Teen',
  },
  teenNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.teenNumeric',
    defaultMessage: '10+',
  },

  junior: {
    id: 'eventify.constants.AgeCategoryEnum.junior',
    defaultMessage: 'Junior',
  },
  juniorNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.juniorNumeric',
    defaultMessage: '16+',
  },

  adult: {
    id: 'eventify.constants.AgeCategoryEnum.adult',
    defaultMessage: 'Adult',
  },
  adultNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.adultNumeric',
    defaultMessage: '20+',
  },

  senior: {
    id: 'eventify.constants.AgeCategoryEnum.senior',
    defaultMessage: 'Senior',
  },
  seniorNumeric: {
    id: 'eventify.constants.AgeCategoryEnum.seniorNumeric',
    defaultMessage: '50+',
  },
});

// Enum class
class AgeCategoryEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }

  get translateNumeric() {
    return messages[`${camelCase(this.name)}Numeric`];
  }

  get group() {
    switch (this) {
      case AgeCategoryEnum.BABY:
      case AgeCategoryEnum.TODDLER:
      case AgeCategoryEnum.PRIMARY:
      case AgeCategoryEnum.TEEN:
        return 'kids';

      case AgeCategoryEnum.JUNIOR:
      case AgeCategoryEnum.ADULT:
      case AgeCategoryEnum.SENIOR:
        return 'adults';

      default:
        return null;
    }
  }
}

AgeCategoryEnum.initEnum([
  'BABY',
  'TODDLER',
  'PRIMARY',
  'TEEN',
  'JUNIOR',
  'ADULT',
  'SENIOR',
]);

export default AgeCategoryEnum;
