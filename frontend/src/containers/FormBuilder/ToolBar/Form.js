import React from 'react';
import { reduxForm } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { validationMessages } from 'commonMessages/index';
import Form from 'components/Form';

export const formName = 'formBuilderToobar';

export default reduxForm({
  form: formName,
  enableReinitialize: true,
  keepDirtyOnReinitialize: false,
  forceUnregisterOnUnmount: true,
  validate(values) {
    let errors = {};

    if (_.isEmpty(values.title)) {
      errors.title = <FormattedMessage {...validationMessages.error} />;
    }

    return errors;
  },
})(Form);
