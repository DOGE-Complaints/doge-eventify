import moment from 'moment';

export default (startsAt, duration) => {
  const timeStart = moment(startsAt, 'HH:mm:ss');
  const timeEnd = timeStart.clone().add(duration, 'm');
  return `${timeStart.format('HH:mm')} – ${timeEnd.format('HH:mm')}`;
};
