import PropTypes from 'prop-types';
import React from 'react';
import Immutable from 'seamless-immutable';
import { connect } from 'react-redux';
import { Field, formValueSelector } from 'redux-form';

import renderFieldError from 'components/FieldError/render';
import Collapse from 'components/Collapse';
import FormControl from 'components/FormControl';
import AdultPresenceOptionsField from 'components/AdultPresenceOptionsField';
import { AgeCategoryEnum } from 'core/evt-enums';
import { FORM_NAME } from '../constants';

export function doShowAdultPresence(ageCategories) {
  const matchedEnums = [
    AgeCategoryEnum.BABY,
    AgeCategoryEnum.TODDLER,
    AgeCategoryEnum.PRIMARY,
    AgeCategoryEnum.TEEN,
  ];

  const notEmpty = ageCategories && ageCategories.length > 0;
  const result =
    notEmpty &&
    ageCategories.every(value => {
      const ageCategoryEnum = AgeCategoryEnum.enumValueOf(value);
      return matchedEnums.includes(ageCategoryEnum);
    });

  return Boolean(result);
}

function AdultPresence({
  ageCategories,
  formControlLabelIntlMessage,
  name,
  ...restProps
}) {
  const fieldProps = {
    ...restProps,
    name,
    component: AdultPresenceOptionsField,
  };
  return (
    <Collapse
      isOpened={doShowAdultPresence(ageCategories)}
      forceInitialAnimation
      unmountClosed
    >
      <FormControl
        labelIntlMessage={formControlLabelIntlMessage}
        inCollapse
        withStar
      >
        <Field {...fieldProps} />
        <Field name="adultPresence" component={renderFieldError} />
      </FormControl>
    </Collapse>
  );
}

AdultPresence.propTypes = {
  name: PropTypes.string,
  formControlLabelIntlMessage: PropTypes.object,
  ageCategories: PropTypes.array,
};

AdultPresence.defaultProps = {
  name: 'adultPresence',
  formControlLabelIntlMessage: null,
  ageCategories: Immutable.from([]),
};

export default connect(state => ({
  ageCategories: formValueSelector(FORM_NAME)(state, 'ageCategories'),
}))(AdultPresence);
