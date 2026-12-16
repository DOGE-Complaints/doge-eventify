import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import _ from 'lodash';

import { EventSchedulingTypeEnum } from 'core/evt-enums';
import { validationMessages } from 'commonMessages';
import { doShowAdultPresence } from './Fields/AdultPresence';

export default values => {
  const errors = {};
  const {
    formatId,
    title,
    description,
    tags,
    adultPresence,
    ageCategories,
    schedulingType,
    languages,
    specificDates,
    regularWeekDays,
    exhibitionWeekDays,
    sessions,
    locations,
    contacts,
    priceGroups,
    media,
    coverMediaId,
    isFreeEvent,
    paymentOptions,
    showEventLanguagesSelect,
    allMedia,
    showSpecificDatesInRegular,
  } = values;

  const contentLangs = values.contentEditLangs;

  if (!formatId) {
    errors.format = <FormattedMessage {...validationMessages.errorFormat} />;
  }

  if (_.isEmpty(contentLangs)) {
    errors.contentLangs = <FormattedMessage {...validationMessages.error} />;
  }

  const titleKeys = _.keys(title);
  if (!_.get(title, _.first(titleKeys))) {
    errors.title = <FormattedMessage {...validationMessages.errorTitle} />;
  } else if (contentLangs) {
    const titleLangs = _.keys(title);
    const emptyTitleLangs = contentLangs.filter(
      l => !titleLangs.includes(l) || !title[l],
    );
    if (emptyTitleLangs.length) {
      errors.title = (
        <FormattedMessage
          {...validationMessages.errorMissingTranslations}
          values={{ langs: emptyTitleLangs.join(', ') }}
        />
      );
    }
  }

  const descriptionKeys = _.keys(description);
  if (!_.get(description, _.first(descriptionKeys))) {
    errors.description = (
      <FormattedMessage {...validationMessages.errorDescription} />
    );
  } else if (contentLangs) {
    const descriptionLangs = _.keys(description);
    const emptyDescriptionLangs = contentLangs.filter(
      l => !descriptionLangs.includes(l) || !description[l],
    );
    if (emptyDescriptionLangs.length) {
      errors.description = (
        <FormattedMessage
          {...validationMessages.errorMissingTranslations}
          values={{ langs: emptyDescriptionLangs.join(', ') }}
        />
      );
    }
  }

  if (!tags || _.isEmpty(tags)) {
    errors.tags = <FormattedMessage {...validationMessages.errorTags} />;
  }

  if (!media || _.isEmpty(media)) {
    errors.media = <FormattedMessage {...validationMessages.errorImages} />;
  } else if (media.length > 1 && !coverMediaId) {
    errors.media = (
      <FormattedMessage {...validationMessages.eventCoverMissing} />
    );
  } else if (coverMediaId || media.length === 1) {
    const coverId = media.length === 1 ? media[0].id : coverMediaId;
    if (!coverId) {
      errors.media = (
        <FormattedMessage {...validationMessages.eventCoverMissing} />
      );
    } else {
      const cropData = _.get(allMedia, [
        coverId,
        'customProperties',
        'manipulations',
      ]);
      if (
        !cropData ||
        (!_.has(cropData, 'card') && !_.has(cropData, 'details'))
      ) {
        errors.media = (
          <FormattedMessage {...validationMessages.eventCoverCropMissing} />
        );
      }
    }
  }

  if (showEventLanguagesSelect && _.isEmpty(languages)) {
    errors.languages = (
      <FormattedMessage {...validationMessages.errorLanguages} />
    );
  }

  if (!ageCategories || _.isEmpty(ageCategories)) {
    errors.ageCategories = (
      <FormattedMessage {...validationMessages.errorAgeCategories} />
    );
  }

  if (doShowAdultPresence(ageCategories) && !adultPresence) {
    errors.adultPresence = (
      <FormattedMessage {...validationMessages.errorAdultPresence} />
    );
  }

  const schedulingEnum = EventSchedulingTypeEnum.enumValueOf(schedulingType);
  if (schedulingEnum === EventSchedulingTypeEnum.SPECIFIC_DATES) {
    if (_.isEmpty(specificDates)) {
      errors.specificDates = (
        <FormattedMessage {...validationMessages.errorDate} />
      );
    }
  }
  if (schedulingEnum === EventSchedulingTypeEnum.REGULAR) {
    if (_.isEmpty(regularWeekDays)) {
      errors.regularWeekDays = (
        <FormattedMessage {...validationMessages.errorRegularWeekDays} />
      );
    }
  }
  if (schedulingEnum === EventSchedulingTypeEnum.EXHIBITION) {
    if (_.isEmpty(exhibitionWeekDays)) {
      errors.exhibitionWeekDays = (
        <FormattedMessage {...validationMessages.errorRegularWeekDays} />
      );
    }
  }

  if (!locations || _.isEmpty(locations)) {
    errors.locations = (
      <FormattedMessage {...validationMessages.errorLocation} />
    );
  }

  if (contacts && _.isEmpty(contacts)) {
    errors.contacts = (
      <FormattedMessage {...validationMessages.errorContacts} />
    );
  }

  if (!isFreeEvent) {
    if (!priceGroups || _.isEmpty(priceGroups)) {
      errors.priceGroups = (
        <FormattedMessage {...validationMessages.errorPrices} />
      );
    } else {
      priceGroups.forEach(({ amount, currencyIso, per }, index) => {
        if (_.isEmpty(_.toString(amount))) {
          _.set(errors, ['priceGroups', index, 'amount'], true);
        }
        if (_.isEmpty(currencyIso)) {
          _.set(errors, ['priceGroups', index, 'currencyIso'], true);
        }
        if (_.isEmpty(per)) {
          _.set(errors, ['priceGroups', index, 'per'], true);
        }
      });
    }
  }

  if (locations && locations.length > 1) {
    locations.forEach((loc, index) => {
      if (
        !isFreeEvent &&
        (!loc.paymentOptions || _.isEmpty(loc.paymentOptions))
      ) {
        if (!errors.locations) errors.locations = [];
        errors.locations[index] = {
          paymentOptions: (
            <FormattedHTMLMessage {...validationMessages.errorPaymentOptions} />
          ),
        };
      }

      if (!loc.dateTimeRules || _.isEmpty(loc.dateTimeRules)) {
        if (!errors.locations) errors.locations = [];
        errors.locations[index] = {
          dateTimeRules: (
            <FormattedHTMLMessage {...validationMessages.errorDateTimeRules} />
          ),
        };
      }
    });

    const allDateTimeRules = locations.reduce((acc, location) => {
      if (location.dateTimeRules) {
        location.dateTimeRules.forEach(rule => {
          acc = _.some(acc, ['value', rule.value]) ? acc : [...acc, rule];
        });
      }
      return acc;
    }, []);

    let lengthOfSchedulingOptions = 0;
    switch (EventSchedulingTypeEnum.of(schedulingType)) {
      case EventSchedulingTypeEnum.REGULAR:
        _.forEach(regularWeekDays, session => {
          lengthOfSchedulingOptions += _.size(session.timeRules);
        });
        if (showSpecificDatesInRegular) {
          _.forEach(sessions, session => {
            lengthOfSchedulingOptions += _.size(session.rules);
          });
        }
        break;
      case EventSchedulingTypeEnum.SPECIFIC_DATES:
        _.forEach(sessions, session => {
          lengthOfSchedulingOptions += _.size(session.rules);
        });
        break;
      case EventSchedulingTypeEnum.EXHIBITION:
        _.forEach(exhibitionWeekDays, session => {
          lengthOfSchedulingOptions += _.size(session.timeRules);
        });
        break;
      default:
        break;
    }

    if (
      !errors.locations &&
      _.size(allDateTimeRules) < lengthOfSchedulingOptions
    ) {
      errors.locations = (
        <FormattedHTMLMessage
          {...validationMessages.errorDistibutingDateTimeRules}
        />
      );
    }
  }

  if (locations && locations.length === 1) {
    if (!isFreeEvent && (!paymentOptions || paymentOptions.length < 1)) {
      errors.paymentOptions = (
        <FormattedHTMLMessage {...validationMessages.errorPaymentOptions} />
      );
    }
  }

  return errors;
};

export const timeValidate = value => {
  if (!value || value.length < 5) {
    return true;
  }
};

export const IS_INCORRECT_TIME_RANGE = Symbol('incorrect time range');

export const startTimeValidate = (value, allValues, form, fieldName) => {
  if (!value || _.size(value) < 5) {
    return true;
  }

  const endTimeFieldName = _.replace(fieldName, 'startTime', 'endTime');
  const endTimeValue = _.get(allValues, endTimeFieldName);

  if (_.size(endTimeValue) === 5 && value > endTimeValue) {
    return IS_INCORRECT_TIME_RANGE;
  }
};

export const endTimeValidate = (value, allValues, form, fieldName) => {
  if (!value || _.size(value) < 5) {
    return true;
  }

  const startTimeFieldName = _.replace(fieldName, 'endTime', 'startTime');
  const startTimeValue = _.get(allValues, startTimeFieldName);

  if (_.size(startTimeValue) === 5 && value < startTimeValue) {
    return IS_INCORRECT_TIME_RANGE;
  }
};

export const draftValidation = values => {
  const errors = {};
  const {
    title,
    locations,
    isFreeEvent,
    schedulingType,
    specificDates,
    regularWeekDays,
    exhibitionWeekDays,
    sessions,
    priceGroups,
    showSpecificDatesInRegular,
  } = values;

  if (!title || _.every(title, _.isEmpty)) {
    errors.title = <FormattedMessage {...validationMessages.errorTitle} />;
  }

  if (!locations || _.isEmpty(locations)) {
    errors.locations = (
      <FormattedMessage {...validationMessages.errorLocation} />
    );
  }

  if (!isFreeEvent && !_.isEmpty(priceGroups)) {
    const schedulingEnum = EventSchedulingTypeEnum.enumValueOf(schedulingType);
    if (schedulingEnum === EventSchedulingTypeEnum.SPECIFIC_DATES) {
      if (_.isEmpty(specificDates)) {
        errors.specificDates = (
          <FormattedMessage {...validationMessages.errorDate} />
        );
      }
    }
    if (schedulingEnum === EventSchedulingTypeEnum.REGULAR) {
      if (_.isEmpty(regularWeekDays)) {
        errors.regularWeekDays = (
          <FormattedMessage {...validationMessages.errorRegularWeekDays} />
        );
      }
    }
    if (schedulingEnum === EventSchedulingTypeEnum.EXHIBITION) {
      if (_.isEmpty(exhibitionWeekDays)) {
        errors.exhibitionWeekDays = (
          <FormattedMessage {...validationMessages.errorRegularWeekDays} />
        );
      }
    }
  }

  if (locations && locations.length > 1) {
    locations.forEach((loc, index) => {
      if (
        !isFreeEvent &&
        (!loc.paymentOptions || _.isEmpty(loc.paymentOptions))
      ) {
        if (!errors.locations) errors.locations = [];
        errors.locations[index] = {
          paymentOptions: (
            <FormattedHTMLMessage {...validationMessages.errorPaymentOptions} />
          ),
        };
      }

      if (!loc.dateTimeRules || _.isEmpty(loc.dateTimeRules)) {
        if (!errors.locations) errors.locations = [];
        errors.locations[index] = {
          dateTimeRules: (
            <FormattedHTMLMessage {...validationMessages.errorDateTimeRules} />
          ),
        };
      }
    });

    const allDateTimeRules = locations.reduce((acc, location) => {
      if (location.dateTimeRules) {
        location.dateTimeRules.forEach(rule => {
          acc = _.some(acc, ['value', rule.value]) ? acc : [...acc, rule];
        });
      }
      return acc;
    }, []);

    let lengthOfSchedulingOptions = 0;
    switch (EventSchedulingTypeEnum.of(schedulingType)) {
      case EventSchedulingTypeEnum.REGULAR:
        _.forEach(regularWeekDays, session => {
          lengthOfSchedulingOptions += _.size(session.timeRules);
        });
        if (showSpecificDatesInRegular) {
          _.forEach(sessions, session => {
            lengthOfSchedulingOptions += _.size(session.rules);
          });
        }
        break;
      case EventSchedulingTypeEnum.SPECIFIC_DATES:
        _.forEach(sessions, session => {
          lengthOfSchedulingOptions += _.size(session.rules);
        });
        break;
      case EventSchedulingTypeEnum.EXHIBITION:
        _.forEach(exhibitionWeekDays, session => {
          lengthOfSchedulingOptions += _.size(session.timeRules);
        });
        break;
      default:
        break;
    }

    if (
      !errors.locations &&
      _.size(allDateTimeRules) < lengthOfSchedulingOptions
    ) {
      errors.locations = (
        <FormattedHTMLMessage
          {...validationMessages.errorDistibutingDateTimeRules}
        />
      );
    }
  }

  return errors;
};
