import { camelCase } from 'lodash';
import { defineMessages } from 'react-intl';

import BaseEnum from './baseEnum';

// Localization
export const messages = defineMessages({
  null: {
    id: 'eventify.constants.ReviewStatusEnum.null',
    defaultMessage: 'Draft',
  },
  inReview: {
    id: 'eventify.constants.ReviewStatusEnum.inReview',
    defaultMessage: 'In review',
  },
  approved: {
    id: 'eventify.constants.ReviewStatusEnum.approved',
    defaultMessage: 'Approved',
  },
  disapproved: {
    id: 'eventify.constants.ReviewStatusEnum.disapproved',
    defaultMessage: 'Not approved (draft)',
  },
});

// Enum class
class ReviewStatusEnum extends BaseEnum {
  get translate() {
    return messages[camelCase(this.name)];
  }
}

ReviewStatusEnum.initEnum(['NULL', 'IN_REVIEW', 'APPROVED', 'DISAPPROVED']);

export default ReviewStatusEnum;
