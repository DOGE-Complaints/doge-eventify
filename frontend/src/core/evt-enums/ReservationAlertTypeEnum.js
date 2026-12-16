import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  required: {
    id: 'eventify.constants.ReservationAlertTypeEnum.required',
    defaultMessage: 'Required',
  },
  optional: {
    id: 'eventify.constants.ReservationAlertTypeEnum.optional',
    defaultMessage: 'Optional',
  },
  notPossible: {
    id: 'eventify.constants.ReservationAlertTypeEnum.notPossible',
    defaultMessage: 'Not possible',
  },
});

// Enum class
class ReservationAlertTypeEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

ReservationAlertTypeEnum.initEnum(['REQUIRED', 'OPTIONAL', 'NOT_POSSIBLE']);

export default ReservationAlertTypeEnum;
