/**
 * ReviewStatusBadge
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';

import { states } from 'commonMessages';
import { ReviewStatusEnum } from 'core/evt-enums';
import Icon from 'components/Icon';
import styles from './styles.scss';

const enumValuesNames = ReviewStatusEnum.enumValues.map(({ name }) => name);

const propTypes = {
  published: PropTypes.bool.isRequired,

  status: PropTypes.oneOf(enumValuesNames),
  fontSize: PropTypes.number,
};

const defaultProps = {
  status: ReviewStatusEnum.NULL.name,
  fontSize: 16,
};

const statusParamsMap = {
  APPROVED: {
    iconName: 'check-circle',
    iconColor: 'green',
    message: states.published,
  },
  DISAPPROVED: {
    iconName: 'cross-circle',
    iconColor: 'red',
    message: ReviewStatusEnum.DISAPPROVED.translate,
  },
  IN_REVIEW: {
    iconName: 'eye',
    iconColor: 'green',
    message: ReviewStatusEnum.IN_REVIEW.translate,
  },
  DRAFT: {
    iconName: 'pen',
    iconColor: 'green',
    message: ReviewStatusEnum.NULL.translate,
  },
  UNPUBLISHED: {
    iconName: 'unpublished',
    iconColor: 'gray',
    message: states.notPublished,
  },
};

const getCurrentStatus = ({ published, statusEnum }) => {
  if (published && statusEnum === ReviewStatusEnum.APPROVED) {
    return statusParamsMap.APPROVED;
  } else if (statusEnum === ReviewStatusEnum.IN_REVIEW) {
    return statusParamsMap.IN_REVIEW;
  } else if (statusEnum === ReviewStatusEnum.NULL) {
    return statusParamsMap.DRAFT;
  } else if (statusEnum === ReviewStatusEnum.DISAPPROVED) {
    return statusParamsMap.DISAPPROVED;
  } else if (statusEnum === ReviewStatusEnum.APPROVED && !published) {
    return statusParamsMap.UNPUBLISHED;
  }
  return null;
};

function ReviewStatusBadge({ status, published, fontSize }) {
  const statusEnum = ReviewStatusEnum.enumValueOf(
    status || ReviewStatusEnum.NULL.name,
  );
  const params = getCurrentStatus({ statusEnum, published });

  return params ? (
    <div styleName="status__item">
      <Icon
        name={params.iconName}
        color={params.iconColor}
        fontSize={`${fontSize}px`}
        containerClassName={styles.status__icon}
      />
      <div styleName="status__text">
        <FormattedMessage {...params.message} />
      </div>
    </div>
  ) : null;
}

ReviewStatusBadge.propTypes = propTypes;
ReviewStatusBadge.defaultProps = defaultProps;

export default ReviewStatusBadge;
