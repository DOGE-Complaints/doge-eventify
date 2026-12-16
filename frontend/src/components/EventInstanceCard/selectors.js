import { createSelector } from 'reselect';
import _ from 'lodash';
import R from 'ramda';
import moment from 'moment';

import EvtConfig from 'core/evt-config';
import { EventAudienceEnum } from 'core/evt-enums';
import urlJoin from 'utils/urlJoin';
import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';

const isUrlAbsolute = R.test(/^https?:\/\/|^\/\//i);
const isUrlRelative = R.complement(isUrlAbsolute);
const joinOrigin = url => urlJoin(EvtConfig.stage.origin, url);
const toAbsoluteUrl = R.cond([[isUrlRelative, joinOrigin], [R.T, R.identity]]);

/**
 * Cover
 */
export const coverSelector = R.pipe(R.propOr('', 'cover'), toAbsoluteUrl);

export const coverTinySrcSelector = createSelector(coverSelector, cover =>
  cover.replace('{{size}}', '/tiny'),
);

const sizes = ['sm', 'md', 'lg'];
export const coverSrcsetSelector = createSelector(coverSelector, cover =>
  sizes.map(size => ({
    src: cover.replace('{{size}}', `/${size}`),
    size,
  })),
);

/**
 * Age categories, audience
 */
export const ageCategoriesSelector = R.propOr([], 'ageCategories');
export const audienceIconNameSelector = createSelector(
  ageCategoriesSelector,
  ageCategories => {
    const audience = EventAudienceEnum.fromAgeCategories(ageCategories);
    switch (audience) {
      case EventAudienceEnum.ADULTS:
        return 'adults-fill';
      case EventAudienceEnum.KIDS:
        return 'kids-fill';
      case EventAudienceEnum.FAMILY:
        return 'family-fill';
      default:
        return null;
    }
  },
);

/**
 * Date, time
 */
export const dateSelector = R.prop('date');
export const startsAtSelector = R.pipe(R.propOr('', 'startsAt'), R.slice(0, 5));
export const durationSelector = R.prop('duration');
export const endsAtSelector = createSelector(
  startsAtSelector,
  durationSelector,
  (startsAt, duration) => {
    const startTime = moment(startsAt, 'HH:mm');
    const endTime = startTime.add(duration, 'm');
    return endTime.isValid() ? endTime.format('HH:mm') : '';
  },
);
export const dateTimeSelector = createSelector(
  dateSelector,
  startsAtSelector,
  durationSelector,
  (date, startsAt, duration) => {
    const parsedDate = moment(date, 'YYYY-MM-DD');
    if (parsedDate.isValid()) {
      const timeRange = timeRangeByStartAndDuration(startsAt, duration);
      return `${parsedDate.format('dddd D MMMM YYYY')} ${timeRange}`;
    }

    return null;
  },
);

/**
 * Prices
 */
export const pricesSelector = R.prop('prices');
export const minPriceSelector = createSelector(
  pricesSelector,
  R.ifElse(
    R.either(R.isNil, R.isEmpty),
    R.always(null),
    R.pipe(
      R.values,
      R.filter(o => o.amount > 0),
      R.sortBy(R.prop('amount')),
      R.nth(0),
    ),
  ),
);

/**
 * Tags
 */
export const tagsSelector = R.pipe(
  R.prop('tags'),
  R.ifElse(R.either(R.isNil, R.isEmpty), R.always(null), tags =>
    R.keys(tags).map(id => ({
      id,
      ...tags[id],
    })),
  ),
);
