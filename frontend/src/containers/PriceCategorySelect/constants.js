import React from 'react';
import { FormattedMessage } from 'react-intl';

import { AgeCategoryEnum } from 'core/evt-enums';

export const FORM_NAME = 'managePriceCategoriesForm';

export const ageCategorySelectOptions = AgeCategoryEnum.enumValues.map(
  ageCategory => ({
    label: <FormattedMessage {...ageCategory.translate} />,
    value: ageCategory.name,
  }),
);
