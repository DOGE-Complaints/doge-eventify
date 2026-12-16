import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  cash: {
    id: 'eventify.constants.PaymentMethodEnum.cash',
    defaultMessage: 'Cash',
  },
  bankTransfer: {
    id: 'eventify.constants.PaymentMethodEnum.bankTransfer',
    defaultMessage: 'Bank transfer',
  },
  bankCard: {
    id: 'eventify.constants.PaymentMethodEnum.bankCard',
    defaultMessage: 'Bank card',
  },
  onlineBooking: {
    id: 'eventify.constants.PaymentMethodEnum.onlineBooking',
    defaultMessage: 'Online booking',
  },
});

// Enum class
class PaymentMethodEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }

  get translateNumeric() {
    return messages[`${camelCase(this.name)}Numeric`];
  }

  get icon() {
    switch (this) {
      case PaymentMethodEnum.CASH:
        return 'payment-cash';

      case PaymentMethodEnum.BANK_TRANSFER:
        return 'payment-bank';

      case PaymentMethodEnum.BANK_CARD:
        return 'payment-card';

      case PaymentMethodEnum.ONLINE_BOOKING:
        return 'payment-online';

      default:
        return null;
    }
  }
}

PaymentMethodEnum.initEnum([
  'CASH',
  'BANK_TRANSFER',
  'BANK_CARD',
  'ONLINE_BOOKING',
]);

export default PaymentMethodEnum;
