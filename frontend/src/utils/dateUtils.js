import moment from 'moment';

export const getDateWithZeroTime = date => {
  const copy = new Date(date.getTime());
  copy.setHours(0, 0, 0, 0);
  return copy;
};

export const getTomorrow = () =>
  getDateWithZeroTime(
    moment()
      .add(1, 'day')
      .toDate(),
  );

export const getWeekRange = () => ({
  from: getDateWithZeroTime(new Date()),
  to: moment()
    .day(7)
    .toDate(),
});

export const getWeekendRange = () => ({
  from: moment()
    .day(6)
    .toDate(),
  to: moment()
    .day(7)
    .toDate(),
});

export const getMonthRange = () => ({
  from: getDateWithZeroTime(new Date()),
  to: moment()
    .endOf('month')
    .toDate(),
});

export const getNextWeekendRange = () => ({
  from: moment()
    .day(13)
    .toDate(),
  to: moment()
    .day(14)
    .toDate(),
});

export const getNextWeekRange = () => ({
  from: moment()
    .day(8)
    .toDate(),
  to: moment()
    .day(14)
    .toDate(),
});

export const getNextMonthRange = () => {
  const nextMonth = moment().add(1, 'month');
  return {
    from: nextMonth.startOf('month').toDate(),
    to: nextMonth.endOf('month').toDate(),
  };
};

export const isSameDay = (date1, date2) => {
  if (!date1 || !date2) {
    return false;
  }

  if (moment.isMoment(date1) && moment.isMoment(date2)) {
    return (
      date1.isSame(date2, 'year') &&
      date1.isSame(date2, 'month') &&
      date1.isSame(date2, 'day')
    );
  }

  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};
