import React from 'react';
import _ from 'lodash';
import { FormattedMessage } from 'react-intl';
import { STATUS } from 'components/UrlAvailabilityChecker';

import { validationMessages } from 'commonMessages';

export default (values, { whitelist }) => {
  const errors = {};
  const {
    activityTypes,
    languages,
    alias,
    aliasStatus,
    title,
    description,
    images,
    coverMediaId,
    contacts,
  } = values;

  if (_.isEmpty(activityTypes)) {
    errors.activityTypes = (
      <FormattedMessage {...validationMessages.errorActivityType} />
    );
  }

  if (_.isEmpty(languages)) {
    errors.languages = (
      <FormattedMessage {...validationMessages.errorLanguage} />
    );
  }

  if (!title) {
    errors.title = <FormattedMessage {...validationMessages.errorTitle} />;
  } else if (languages) {
    const titleLangs = Object.keys(title);
    const emptyTitleLangs = languages.filter(
      l => !titleLangs.includes(l) || !title[l],
    );
    if (emptyTitleLangs.length) {
      errors.title =
        languages.length > 1 ? (
          <FormattedMessage
            {...validationMessages.errorMissingTranslations}
            values={{ langs: emptyTitleLangs.join(', ') }}
          />
        ) : (
          <FormattedMessage {...validationMessages.errorTitle} />
        );
    }
  }

  if (!description) {
    errors.description = (
      <FormattedMessage {...validationMessages.errorDescription} />
    );
  } else if (languages) {
    const descriptionLangs = Object.keys(description);
    const emptyDescriptionLangs = languages.filter(
      l => !descriptionLangs.includes(l) || !description[l],
    );
    if (emptyDescriptionLangs.length) {
      errors.description =
        languages.length > 1 ? (
          <FormattedMessage
            {...validationMessages.errorMissingTranslations}
            values={{ langs: emptyDescriptionLangs.join(', ') }}
          />
        ) : (
          <FormattedMessage {...validationMessages.errorDescription} />
        );
    }
  }

  if (_.isEmpty(alias)) {
    errors.alias = <FormattedMessage {...validationMessages.errorAlias} />;
  } else if (aliasStatus === STATUS.NORMAL || aliasStatus === STATUS.PENDING) {
    errors.alias = <FormattedMessage {...validationMessages.notCheckedAlias} />;
  } else if (aliasStatus === STATUS.INVALID) {
    errors.alias = <FormattedMessage {...validationMessages.invalidAlias} />;
  }

  if (_.isEmpty(images)) {
    errors.images = <FormattedMessage {...validationMessages.errorImages} />;
  } else if (images.length > 1 && !coverMediaId) {
    errors.images = (
      <FormattedMessage {...validationMessages.errorImageCover} />
    );
  }

  if (_.isEmpty(contacts)) {
    errors.contacts = (
      <FormattedMessage {...validationMessages.errorContacts} />
    );
  }

  const whitelistExist = _.isArray(whitelist) && !_.isEmpty(whitelist);

  return whitelistExist ? _.pick(errors, whitelist) : errors;
};
