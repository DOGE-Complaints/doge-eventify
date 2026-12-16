import { ReviewStatusEnum } from 'core/evt-enums';
import { states } from 'commonMessages';

const statusValues = {
  draft: {
    label: ReviewStatusEnum.NULL.translate,
    filter: {
      status: '\\\\null',
    },
  },
  inReview: {
    label: ReviewStatusEnum.IN_REVIEW.translate,
    filter: {
      status: ReviewStatusEnum.IN_REVIEW.name,
    },
  },
  approved: {
    label: ReviewStatusEnum.APPROVED.translate,
    filter: {
      status: ReviewStatusEnum.APPROVED.name,
      published: 0,
    },
  },
  disapproved: {
    label: ReviewStatusEnum.DISAPPROVED.translate,
    filter: {
      status: ReviewStatusEnum.DISAPPROVED.name,
    },
  },
  published: {
    label: states.published,
    filter: {
      status: ReviewStatusEnum.APPROVED.name,
      published: 1,
    },
  },
};

export { statusValues };
