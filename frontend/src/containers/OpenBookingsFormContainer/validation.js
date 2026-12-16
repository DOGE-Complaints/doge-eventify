import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { EventSchedulingTypeEnum } from 'core/evt-enums';
import { validationMessages } from 'commonMessages';

export default (values, props) => {
  const { instancesList, amountList, period } = values;
  const { schedulingTypeEnum } = props;

  const errors = {};

  if (_.isArray(instancesList) && !_.isEmpty(instancesList)) {
    if (_.every(instancesList, location => _.isEmpty(location.sessions))) {
      errors.instancesList = (
        <FormattedMessage {...validationMessages.sessionRequired} />
      );
    }
  }

  if (_.isArray(amountList) && !_.isEmpty(amountList)) {
    amountList.forEach((amountObj, index) => {
      if (amountObj.amount) {
        const amount = _.toNumber(amountObj.amount);
        if (!_.isInteger(amount) || amount < 1) {
          if (!errors.amountList) errors.amountList = [];
          errors.amountList[index] = {
            amount: (
              <FormattedMessage
                {...validationMessages.notPositiveNaturalNumber}
              />
            ),
          };
        }
      }
    });
  }

  const periodRequired =
    schedulingTypeEnum !== EventSchedulingTypeEnum.SPECIFIC_DATES;
  if (periodRequired && (!period.from || !period.to)) {
    errors.period = <FormattedMessage {...validationMessages.periodRequired} />;
  }

  return errors;
};
