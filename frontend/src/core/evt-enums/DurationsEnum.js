import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  day: {
    id: 'eventify.constants.DurationsEnum.day',
    defaultMessage: 'day',
  },
  month: {
    id: 'eventify.constants.DurationsEnum.month',
    defaultMessage: 'month',
  },
  year: {
    id: 'eventify.constants.DurationsEnum.year',
    defaultMessage: 'year',
  },
});

// Enum class
class DurationsEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

DurationsEnum.initEnum(['DAY', 'MONTH', 'YEAR']);

export default DurationsEnum;
