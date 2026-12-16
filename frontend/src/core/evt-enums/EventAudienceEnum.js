import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';
import AgeCategoryEnum from './AgeCategoryEnum';

// Localization
export const messages = defineMessages({
  family: {
    id: 'eventify.constants.EventAudienceEnum.family',
    defaultMessage: 'Family',
  },
  kids: {
    id: 'eventify.constants.EventAudienceEnum.kids',
    defaultMessage: 'Kids',
  },
  adults: {
    id: 'eventify.constants.EventAudienceEnum.adults',
    defaultMessage: 'Adults',
  },
});

// Enum class
class EventAudienceEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }

  get categories() {
    switch (this) {
      case EventAudienceEnum.KIDS:
        return [
          AgeCategoryEnum.BABY,
          AgeCategoryEnum.TODDLER,
          AgeCategoryEnum.PRIMARY,
          AgeCategoryEnum.TEEN,
        ];

      case EventAudienceEnum.ADULTS:
        return [
          AgeCategoryEnum.JUNIOR,
          AgeCategoryEnum.ADULT,
          AgeCategoryEnum.SENIOR,
        ];

      case EventAudienceEnum.FAMILY:
        return AgeCategoryEnum.enumValues;

      default:
        return null;
    }
  }
}

EventAudienceEnum.initEnum(['FAMILY', 'KIDS', 'ADULTS']);

EventAudienceEnum.fromAgeCategories = (ageCategories = []) => {
  const value = ageCategories.reduce((acc, category) => {
    if (acc === 'FAMILY') return acc;

    switch (AgeCategoryEnum.enumValueOf(category)) {
      case AgeCategoryEnum.BABY:
      case AgeCategoryEnum.TODDLER:
      case AgeCategoryEnum.PRIMARY:
      case AgeCategoryEnum.TEEN:
        return acc === 'ADULTS' ? 'FAMILY' : 'KIDS';

      case AgeCategoryEnum.JUNIOR:
      case AgeCategoryEnum.ADULT:
      case AgeCategoryEnum.SENIOR:
        return acc === 'KIDS' ? 'FAMILY' : 'ADULTS';

      default:
        return acc;
    }
  }, null);

  return value ? EventAudienceEnum.enumValueOf(value) : null;
};

export default EventAudienceEnum;
