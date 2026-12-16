import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  basic: {
    id: 'eventify.constants.LanguageLevelEnum.basic',
    defaultMessage: 'Basic',
  },
  conversational: {
    id: 'eventify.constants.LanguageLevelEnum.conversational',
    defaultMessage: 'Conversational',
  },
  fluent: {
    id: 'eventify.constants.LanguageLevelEnum.fluent',
    defaultMessage: 'Fluent',
  },
  native: {
    id: 'eventify.constants.LanguageLevelEnum.native',
    defaultMessage: 'Native',
  },
});

// Enum class
class LanguageLevelEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

LanguageLevelEnum.initEnum(['BASIC', 'CONVERSATIONAL', 'FLUENT', 'NATIVE']);

export default LanguageLevelEnum;
