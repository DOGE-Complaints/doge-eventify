import React from 'react';
import { FormattedMessage } from 'react-intl';

import { validationMessages } from 'commonMessages';

const validate = values => {
  const errors = {};

  const email = values.email;
  if (!email) {
    errors.email = <FormattedMessage {...validationMessages.error} />;
  } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(email)) {
    errors.email = <FormattedMessage {...validationMessages.invalidEmail} />;
  }

  const password = values.password;
  if (!password) {
    errors.password = <FormattedMessage {...validationMessages.error} />;
  } else if (password.length < 7) {
    errors.password = (
      <FormattedMessage
        {...validationMessages.passwordLength}
        values={{ number: 7 }}
      />
    );
  }

  return errors;
};

export default validate;
