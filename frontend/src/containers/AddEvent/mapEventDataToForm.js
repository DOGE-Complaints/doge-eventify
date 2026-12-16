import _ from 'lodash';
import moment from 'moment';
import {
  UrlTypesEnum,
  EventSchedulingTypeEnum,
  WeekDayEnum,
} from 'core/evt-enums';

const availibleKeys = [
  'title',
  'description',
  'format',
  'formatId',
  'audience',
  'adultPresence',
  'languages',
  'schedulingType',
  'ageCategories',
  'dateFrom',
  'dateTo',
  'coverMediaId',
  'ageFrom',
  'ageTo',
  'media',
  'holidayBreaks',
  'urls',
  'contacts',
  'tags',
  'locations',
  'isFreeEvent',
  'priceGroups',
  'instances',
  'status',
  'published',
  'pricingComment',
];

const WEEK_DAYS_TOTAL = WeekDayEnum.enumValues.length;
const arrOfNumbersToArrOfObj = arr => arr.map(id => ({ id }));

const getLocations = (event = {}) => {
  let locations = [];

  if (_.isArray(event.locations)) {
    locations = event.locations;
  } else if (_.isArray(event.instances)) {
    locations = _.map(event.instances, 'location');
  }

  locations = locations
    .filter(location => _.has(location, 'address'))
    .map(location => ({
      ...location,
      dateTimeRules: [],
      key: location.id,
    }));

  return _.keyBy(locations, 'id');
};

const getDateRange = (event = {}) => ({
  from: _.isNil(event.dateFrom) ? null : new Date(event.dateFrom),
  to: _.isNil(event.dateTo) ? null : new Date(event.dateTo),
});

const getSpecificDatesSessions = event => {
  const instances = _.filter(_.get(event, 'instances', []), ({ date }) =>
    _.isString(date),
  );
  const groupedInstancesByDate = _.groupBy(instances, inst =>
    moment(inst.date, 'YYYY-MM-DD')
      .toDate()
      .toString(),
  );
  const orderedGroupsDates = _.orderBy(Object.keys(groupedInstancesByDate));

  return _.reduce(
    orderedGroupsDates,
    (acc, dateString) => {
      const date = moment(dateString);
      const sessionGroup = groupedInstancesByDate[dateString];
      const sessionRules = sessionGroup.map(({ startsAt }) => ({
        startTime: _.isString(startsAt) ? startsAt.slice(0, -3) : null,
      }));
      const uniqSessionRules = _.uniqBy(sessionRules, 'startTime');

      acc.sessions[dateString] = {
        rules: _.orderBy(uniqSessionRules, 'startTime'),
      };
      acc.specificDates = _.concat(acc.specificDates, date.toDate());

      sessionGroup.forEach(({ startsAt, locationId }) => {
        const startTime = _.isString(startsAt) ? startsAt.slice(0, -3) : null;
        const label = `${date.format('DD/MM')} ${startTime}`;
        const locationDateTimeRules = _.get(
          acc.locationsSessions,
          [locationId, 'dateTimeRules'],
          [],
        );
        acc.locationsSessions[locationId] = {
          dateTimeRules: _.concat(locationDateTimeRules, {
            startTime,
            date: dateString,
            label,
            value: label,
            title: label,
          }),
        };
      });

      return acc;
    },
    { specificDates: [], sessions: {}, locationsSessions: {} },
  );
};

const getRegularSessions = event => {
  const locationsSessions = {};
  const filteredInstances = _.get(event, 'instances', [])
    .filter(({ weekDay, weekNumber, date }) =>
      _.every([_.isNumber(weekDay), _.isNumber(weekNumber), _.isNull(date)]),
    )
    .map(instance => ({
      ...instance,
      groupKey: instance.weekDay + instance.weekNumber * WEEK_DAYS_TOTAL,
    }));
  const groupedRegular = _.groupBy(filteredInstances, 'groupKey');

  const regularWeekDays = Object.keys(groupedRegular).map(fullId => {
    const data = groupedRegular[fullId];
    const groupWeekNumber = _.first(data).weekNumber;
    const groupWeekDay = _.first(data).weekDay;
    const title = moment.weekdays(groupWeekDay);
    const timeRules = data.map(
      ({ weekDay, weekNumber, startsAt, duration, locationId }) => {
        const startTime = startsAt.slice(0, -3);
        const label = `${moment.weekdaysShort(weekDay).toUpperCase()} (${
          weekNumber
        } week) ${startTime}`;
        const locationDateTimeRules = _.get(
          locationsSessions,
          [locationId, 'dateTimeRules'],
          [],
        );

        locationsSessions[locationId] = {
          dateTimeRules: _.concat(locationDateTimeRules, {
            weekDay,
            weekNumber,
            duration,
            startTime,
            label,
            value: label,
            title: label,
          }),
        };

        return { startTime };
      },
    );
    const uniqTimeRules = _.uniqBy(timeRules, 'startTime');

    return {
      id: Number(fullId),
      weekIndex: groupWeekNumber,
      weekNumber: groupWeekNumber,
      weekDay: groupWeekDay,
      title,
      timeRules: uniqTimeRules,
    };
  });

  return { regularWeekDays, locationsSessions };
};

const getRegularSpecificDatesSessions = event => {
  const regularSessions = getRegularSessions(event);
  const specificDatesSessions = getSpecificDatesSessions(event);
  const specificDatesLocationsSessions = _.get(
    specificDatesSessions,
    'locationsSessions',
    {},
  );
  const partialLocationsSessions = _.mapValues(
    regularSessions.locationsSessions,
    (locationsSession, locationId) => {
      const specificDatesRules = _.get(
        specificDatesSessions,
        ['locationsSessions', locationId, 'dateTimeRules'],
        [],
      );
      return {
        dateTimeRules: [
          ...locationsSession.dateTimeRules,
          ...specificDatesRules,
        ],
      };
    },
  );

  const locationsSessions = {};
  _.assign(
    locationsSessions,
    specificDatesLocationsSessions,
    partialLocationsSessions,
  );

  return {
    specificDatesInRegular: specificDatesSessions.specificDates,
    regularWeekDays: regularSessions.regularWeekDays,
    sessions: specificDatesSessions.sessions,
    locationsSessions,
  };
};

const getExhibitionSessions = event => {
  const locationsSessions = {};
  const filteredInstances = _.get(event, 'instances', []).filter(
    ({ weekDay }) => _.isNumber(weekDay),
  );
  const groupedExhibition = _.groupBy(filteredInstances, 'weekDay');

  const exhibitionWeekDays = Object.keys(groupedExhibition).map(weekDay => {
    const data = groupedExhibition[weekDay];
    const groupWeekDay = _.first(data).weekDay;
    const title = moment.weekdays(groupWeekDay);
    const timeRules = data.map(
      ({ weekDay, startsAt, duration, locationId }) => {
        const startTime = startsAt.slice(0, -3);
        const endTime = moment(startTime, 'HH:mm')
          .add(duration, 'm')
          .format('HH:mm');
        const label = `${moment.weekdaysShort(weekDay).toUpperCase()} ${
          startTime
        }`;
        const locationDateTimeRules = _.get(
          locationsSessions,
          [locationId, 'dateTimeRules'],
          [],
        );

        locationsSessions[locationId] = {
          dateTimeRules: _.concat(locationDateTimeRules, {
            startTime,
            endTime,
            label,
            duration,
            value: label,
            title: label,
            weekDay: _.toNumber(weekDay),
          }),
        };

        return { startTime, endTime };
      },
    );

    return {
      weekIndex: 1,
      weekNumber: 1,
      weekDay: _.toNumber(weekDay),
      title,
      timeRules: _.uniqBy(timeRules, 'startTime'),
    };
  });

  return { exhibitionWeekDays, locationsSessions };
};

const getSessionsData = (event = {}) => {
  const schedulingType = EventSchedulingTypeEnum.of(event.schedulingType);

  switch (schedulingType) {
    case EventSchedulingTypeEnum.SPECIFIC_DATES:
      return getSpecificDatesSessions(event);
    case EventSchedulingTypeEnum.REGULAR:
      return _.some(event.instances, instance => !_.isNull(instance.date))
        ? getRegularSpecificDatesSessions(event)
        : getRegularSessions(event);
    case EventSchedulingTypeEnum.EXHIBITION:
      return getExhibitionSessions(event);
    default:
      return {};
  }
};

export default ({ event, eventUrls }) => {
  if (!_.isObject(event)) return {};

  const { instances } = event;
  const data = _.pick(event, availibleKeys);
  const { locationsSessions, ...sessionsData } = getSessionsData(event);
  const priceGroups = _.flatMap(_.get(data, 'priceGroups', []), 'prices');
  const returnValue = _.omit(data, ['instances', 'priceGroups', 'locations']);
  returnValue.dateRange = getDateRange(event);
  returnValue.duration = _.get(_.first(instances), 'duration');
  returnValue.priceGroups = _.map(priceGroups, o => _.omit(o, 'priceCategory'));
  returnValue.locations = _.map(getLocations(event), location => ({
    ...location,
    ..._.get(locationsSessions, location.id, {}),
  }));
  returnValue.paymentOptions =
    _.flatMap(returnValue.locations, 'paymentOptions') || [];
  returnValue.hasMultipleLocations = _.size(returnValue.locations) > 1;
  returnValue.media = arrOfNumbersToArrOfObj(_.get(returnValue, 'media', []));
  returnValue.showSpecificDatesInRegular = _.every([
    event.schedulingType === EventSchedulingTypeEnum.REGULAR.name,
    _.some(event.instances, instance => !_.isNil(instance.date)),
  ]);

  let signupUrl = null;
  if (_.isObject(eventUrls)) {
    const externalSignupUrl = _.find(eventUrls, [
      'type',
      UrlTypesEnum.EXTERNAL_SIGNUP.name,
    ]);
    if (externalSignupUrl && externalSignupUrl.url) {
      signupUrl = externalSignupUrl.url;
    }
  }

  return _.omitBy({ ...returnValue, ...sessionsData, signupUrl }, _.isNil);
};
