import moment from 'moment';
import _ from 'lodash';

import { AgeCategoryEnum, AdultPresenceEnum } from 'core/evt-enums';
import langs from 'constants/langs';
import * as dateUtils from 'utils/dateUtils';
import { dateTime } from 'commonMessages';

const periodFastChoices = [
  {
    name: 'today',
    label: dateTime.today,
    from: dateUtils.getDateWithZeroTime(new Date()),
    to: dateUtils.getDateWithZeroTime(new Date()),
  },
  {
    name: 'tomorrow',
    label: dateTime.tomorrow,
    from: dateUtils.getTomorrow(),
    to: dateUtils.getTomorrow(),
  },
  {
    name: 'thisWeekend',
    label: dateTime.thisWeekend,
    ...dateUtils.getWeekendRange(),
  },
  {
    name: 'nextWeekend',
    label: dateTime.nextWeekend,
    ...dateUtils.getNextWeekendRange(),
  },
  {
    name: 'thisWeek',
    label: dateTime.thisWeek,
    ...dateUtils.getWeekRange(),
  },
  {
    name: 'nextWeek',
    label: dateTime.nextWeek,
    ...dateUtils.getNextWeekRange(),
  },
  {
    name: 'thisMonth',
    label: dateTime.thisMonth,
    ...dateUtils.getMonthRange(),
  },
  {
    name: 'nextMonth',
    label: dateTime.nextMonth,
    ...dateUtils.getNextMonthRange(),
  },
].map(item => ({
  ...item,
  from: moment(item.from).format('YYYY-MM-DD'),
  to: moment(item.to).format('YYYY-MM-DD'),
}));

const weekdays = _.range(1, 8).map(weekday => ({
  name: `${weekday}-weekday`,
  label: moment()
    .isoWeekday(weekday)
    .format('dd'),
  weekday,
  value: _.toString(weekday),
  style: {
    padding: 0,
    lineHeight: '34px',
    minWidth: 36,
    textAlign: 'center',
  },
}));

const timeChoices = [
  {
    name: 'before12',
    label: dateTime.before12,
    value: '1',
  },
  {
    name: '12-18',
    label: dateTime.between1218,
    value: '2',
  },
  {
    name: 'after18',
    label: dateTime.after18,
    value: '3',
  },
];

const ageCategories = _.map(AgeCategoryEnum.enumValues, category => ({
  name: category.name,
  value: category.name,
  label: category.translate,
}));

const adultPresence = _.map(AdultPresenceEnum.enumValues, item => ({
  name: item.name,
  value: item.name,
  label: item.translate,
}));

const languages = langs.all().map(({ name, code }) => ({
  name,
  label: name,
  value: code,
}));

export const UI = {
  periodFastChoices,
  weekdays,
  timeChoices,
  ageCategories,
  adultPresence,
  languages,
};
