/* eslint-disable consistent-return, import/no-unresolved */
import React from 'react';
import isURL from 'validator/lib/isURL';
import isEmail from 'validator/lib/isEmail';
import Video from 'components/Video';
import { FormattedMessage } from 'react-intl';
import { validationMessages } from 'commonMessages';
import _ from 'lodash';

export const required = value => (value ? undefined : 'Required');

export const minLength = min => value => {
  if (value && value.length < min) {
    return (
      <FormattedMessage
        {...validationMessages.invalidMinLenght}
        values={{
          value: min,
        }}
      />
    );
  }
};

export const maxLength = max => value => {
  if (value && value.length > max) {
    return (
      <FormattedMessage
        {...validationMessages.invalidMaxLenght}
        values={{
          value: max,
        }}
      />
    );
  }
};

export const url = (value = '') => {
  if (!isURL(value)) {
    return <FormattedMessage {...validationMessages.invalidUrl} />;
  }
};

export const videoUrl = (value = '') => {
  if (url(value) || !Video.canPlay(value)) {
    return <FormattedMessage {...validationMessages.invalidUrl} />;
  }
};

export const email = (value = '') => {
  if (!isEmail(value)) {
    return <FormattedMessage {...validationMessages.invalidEmail} />;
  }
};

const reSlug = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
export const slug = value => {
  if (!reSlug.test(value)) {
    return <FormattedMessage {...validationMessages.invalid} />;
  }
};

export const positiveInteger = (value = '') => {
  const number = _.toNumber(value);
  if (!_.isInteger(number) || number < 0) {
    return <FormattedMessage {...validationMessages.shouldBePositiveNumber} />;
  }
};
