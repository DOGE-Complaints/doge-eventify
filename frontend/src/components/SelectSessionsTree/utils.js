import moment from 'moment';
import _ from 'lodash';

import { dateTime } from 'commonMessages';
import { EventSchedulingTypeEnum } from 'core/evt-enums';

const makeSpecificDatesNodes = (nodes = []) =>
  nodes.reduce((acc, current) => {
    const date = _.get(current, 'date', 0);
    const startTime = moment(_.get(current, 'startsAt', 0), 'HH:mm:ss').format(
      'HH:mm',
    );
    const matchedDateIndex = _.findIndex(acc, ['date', date]);
    const formattedDate = moment(date, 'YYYY-MM-DD').format('D MMMM YYYY');

    if (matchedDateIndex > -1) {
      const parent = acc[matchedDateIndex];

      acc[matchedDateIndex] = {
        ...parent,
        id: `${parent.id}-${current.id}`,
        children: [
          ...parent.children,
          {
            id: String(current.id),
            nodeLabel: startTime,
          },
        ],
      };
    } else {
      acc.push({
        id: String(current.id),
        date,
        nodeLabel: formattedDate,
        children: [
          {
            id: String(current.id),
            nodeLabel: startTime,
          },
        ],
      });
    }

    return acc;
  }, []);

const makeRegularDatesNodes = (intl, nodes = []) => {
  const weekDaysOccurrence = _.countBy(nodes, 'weekDay');
  const sortedNodes = _.sortBy(nodes, 'weekNumber');

  return sortedNodes.reduce((acc, current) => {
    const weekDay = _.get(current, 'weekDay', 0);
    const weekNumber = _.get(current, 'weekNumber', 0);
    const startTime = moment(_.get(current, 'startsAt', 0), 'HH:mm:ss').format(
      'HH:mm',
    );

    const matchedWeekDayIndex = _.findIndex(acc, node => {
      const dayIsMatched =
        node.weekDay === weekDay && node.weekNumber === weekNumber;
      const allWeeksDayIsMatched =
        node.weekDay === weekDay && weekDaysOccurrence[weekDay] % 5 === 0; // Check if day exist in all 5 weeks
      return dayIsMatched || allWeeksDayIsMatched;
    });

    if (matchedWeekDayIndex > -1) {
      const parent = acc[matchedWeekDayIndex];
      const alreadyAddedDayIndex = _.findIndex(parent.children, [
        'startTime',
        startTime,
      ]);

      let children = parent.children;
      if (alreadyAddedDayIndex !== -1) {
        const alreadyAddedDay = children[alreadyAddedDayIndex];

        children[alreadyAddedDayIndex] = {
          ...alreadyAddedDay,
          id: `${alreadyAddedDay.id}-${current.id}`,
        };
      } else {
        children = [
          ...children,
          {
            id: String(current.id),
            nodeLabel: startTime,
            startTime,
          },
        ];
      }

      acc[matchedWeekDayIndex] = {
        ...parent,
        id: `${parent.id}-${current.id}`,
        children,
      };
    } else {
      const nodeLabel =
        weekDaysOccurrence[current.weekDay] % 5 === 0
          ? makeWeekDaysLabel(intl, current, true)
          : makeWeekDaysLabel(intl, current, false);

      acc.push({
        id: String(current.id),
        weekDay,
        weekNumber,
        nodeLabel,
        children: [
          {
            id: String(current.id),
            nodeLabel: startTime,
            startTime,
          },
        ],
      });
    }

    return acc;
  }, []);
};

const makeExhibitionDatesNodes = (intl, nodes = []) =>
  nodes.reduce((acc, current) => {
    const weekNumber = _.get(current, 'weekNumber', 1); // 1 - due to possible difference in data format of options and input.value
    const weekDay = _.get(current, 'weekDay', 0);
    const startTime = moment(_.get(current, 'startsAt', 0), 'HH:mm:ss').format(
      'HH:mm',
    );
    const matchedWeekDayIndex = _.findIndex(acc, ['weekDay', weekDay]);

    if (matchedWeekDayIndex > -1) {
      const parent = acc[matchedWeekDayIndex];

      acc[matchedWeekDayIndex] = {
        ...parent,
        id: `${parent.id}-${current.id}`,
        children: [
          ...parent.children,
          {
            id: String(current.id),
            nodeLabel: startTime,
          },
        ],
      };
    } else {
      acc.push({
        id: String(current.id),
        weekNumber,
        weekDay,
        nodeLabel: makeWeekDaysLabel(intl, current, true),
        children: [
          {
            id: String(current.id),
            nodeLabel: startTime,
          },
        ],
      });
    }

    return acc;
  }, []);

const makeWeekDaysLabel = (intl, node = [], withoutWeekNumber) => {
  const dayName = moment.weekdays(node.weekDay === 7 ? 0 : node.weekDay);
  const weekWord = intl.formatMessage(dateTime.week);

  return withoutWeekNumber
    ? `${dayName}`
    : `${dayName}, ${weekWord} ${node.weekNumber}`;
};

const sortDateTimeOptions = options => {
  if (
    options[0].schedulingType === EventSchedulingTypeEnum.SPECIFIC_DATES.name
  ) {
    return options.sort(
      (a, b) => (moment(a.date, 'YYYY-MM-DD').isAfter(b.date) ? 1 : -1),
    );
  }
  return options.sort((a, b) => {
    if (a.weekNumber === b.weekNumber) {
      if (a.weekDay === b.weekDay) {
        return a.startTime > b.startTime ? 1 : -1;
      }
      return a.weekDay > b.weekDay ? 1 : -1;
    }
    return a.weekNumber > b.weekNumber ? 1 : -1;
  });
};

const prepareNodes = (intl, options) => {
  if (_.isEmpty(options)) return [];

  const sortedOptions = sortDateTimeOptions(options);
  const firstOption = sortedOptions[0];
  const firstOptionSchedulingType = EventSchedulingTypeEnum.of(
    firstOption.schedulingType,
  );

  let formattedNodes;
  if (firstOptionSchedulingType !== EventSchedulingTypeEnum.REGULAR) {
    switch (firstOptionSchedulingType) {
      case EventSchedulingTypeEnum.SPECIFIC_DATES:
        formattedNodes = makeSpecificDatesNodes(options);
        break;
      case EventSchedulingTypeEnum.EXHIBITION:
        formattedNodes = makeExhibitionDatesNodes(intl, options);
        break;
      default:
        return [];
    }
  } else {
    const separatedNodes = options.reduce(
      (acc, option) => {
        if (_.isNull(option.date)) {
          acc.regular.push(option);
        } else {
          acc.specific.push(option);
        }

        return acc;
      },
      { regular: [], specific: [] },
    );
    const formattedRegularNodes = _.isEmpty(separatedNodes.regular)
      ? []
      : makeRegularDatesNodes(intl, separatedNodes.regular);
    const formattedSpecificNodes = _.isEmpty(separatedNodes.specific)
      ? []
      : makeSpecificDatesNodes(separatedNodes.specific);

    formattedNodes = [...formattedRegularNodes, ...formattedSpecificNodes];
  }

  return formattedNodes;
};

const prepareCheckedIds = (nodes, checkedIds) => {
  return nodes.reduce((acc, node) => {
    const childrenArr = _.get(node, 'children', []);
    const checkedChildrenNodes = _.filter(childrenArr, child => {
      const idsArray = child.id.split('-');

      return _.some(idsArray, id => _.includes(checkedIds, _.toNumber(id)));
    });
    const checkedChildrenArr = _.map(checkedChildrenNodes, 'id');

    return [...acc, ...checkedChildrenArr];
  }, []);
};

const prepareCheckedValue = checked => {
  const checkedIds = _.map(checked, nodeId => nodeId.split('-'));
  const idsArray = _.flatten(checkedIds);

  return _.map(idsArray, id => _.toNumber(id));
};

export { prepareNodes, prepareCheckedIds, prepareCheckedValue };
