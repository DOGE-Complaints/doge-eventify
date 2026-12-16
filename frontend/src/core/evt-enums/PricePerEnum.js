import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  week: {
    id: 'eventify.constants.PricePerEnum.week',
    defaultMessage: 'Week',
  },
  session: {
    id: 'eventify.constants.PricePerEnum.session',
    defaultMessage: 'Session',
  },
  month: {
    id: 'eventify.constants.PricePerEnum.month',
    defaultMessage: 'Month',
  },
  trimester: {
    id: 'eventify.constants.PricePerEnum.trimester',
    defaultMessage: 'Trimester',
  },
  semester: {
    id: 'eventify.constants.PricePerEnum.semester',
    defaultMessage: 'Semester',
  },
  year: {
    id: 'eventify.constants.PricePerEnum.year',
    defaultMessage: 'Year',
  },
  pack: {
    id: 'eventify.constants.PricePerEnum.pack',
    defaultMessage: 'Pack',
  },
});

// Enum class
class PricePerEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

PricePerEnum.initEnum([
  'SESSION',
  'PACK',
  'WEEK',
  'MONTH',
  'TRIMESTER',
  'SEMESTER',
  'YEAR',
]);

export default PricePerEnum;
