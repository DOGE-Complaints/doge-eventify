import React from 'react';
import { reduxForm } from 'redux-form';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { validationMessages } from 'commonMessages/index';
import Form from 'components/Form';

export default reduxForm({
  form: 'formBuilder',
  enableReinitialize: true,
  validate(values) {
    let errors = {};

    if (_.isEmpty(values.name)) {
      errors.name = <FormattedMessage {...validationMessages.error} />;
    }

    return errors;
  },
})(Form);
