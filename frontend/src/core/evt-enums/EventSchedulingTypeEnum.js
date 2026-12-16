import { camelCase, has } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  specificDates: {
    id: 'eventify.constants.EventSchedulingTypeEnum.specificDates',
    defaultMessage: 'Specific dates',
  },
  specificDatesOtherName: {
    id: 'eventify.constants.EventSchedulingTypeEnum.specificDatesOtherName',
    defaultMessage: 'Independent',
  },
  regular: {
    id: 'eventify.constants.EventSchedulingTypeEnum.regular',
    defaultMessage: 'Regular',
  },
  exhibition: {
    id: 'eventify.constants.EventSchedulingTypeEnum.exhibition',
    defaultMessage: 'Exhibition',
  },
});

// Enum class
class EventSchedulingTypeEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }

  get otherTranslate() {
    const name = camelCase(this.name);
    const otherName = `${name}OtherName`;
    return has(messages, otherName) ? messages[otherName] : messages[name];
  }
}

EventSchedulingTypeEnum.initEnum(['SPECIFIC_DATES', 'REGULAR', 'EXHIBITION']);

export default EventSchedulingTypeEnum;
