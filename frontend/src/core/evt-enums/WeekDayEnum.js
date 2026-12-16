import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  monday: {
    id: 'eventify.constants.WeekDayEnum.monday',
    defaultMessage: 'Monday',
  },
  tuesday: {
    id: 'eventify.constants.WeekDayEnum.tuesday',
    defaultMessage: 'Tuesday',
  },
  wednesday: {
    id: 'eventify.constants.WeekDayEnum.wednesday',
    defaultMessage: 'Wednesday',
  },
  thursday: {
    id: 'eventify.constants.WeekDayEnum.thursday',
    defaultMessage: 'Thursday',
  },
  friday: {
    id: 'eventify.constants.WeekDayEnum.friday',
    defaultMessage: 'Friday',
  },
  saturday: {
    id: 'eventify.constants.WeekDayEnum.saturday',
    defaultMessage: 'Saturday',
  },
  sunday: {
    id: 'eventify.constants.WeekDayEnum.sunday',
    defaultMessage: 'Sunday',
  },
});

// Enum class
class WeekDayEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }

  get weekDay() {
    return this.ordinal + 1;
  }
}

WeekDayEnum.initEnum([
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
  'SUNDAY',
]);

export default WeekDayEnum;
