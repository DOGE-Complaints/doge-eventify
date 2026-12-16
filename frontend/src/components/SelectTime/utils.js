import moment from 'moment';
import _ from 'lodash';

import { dateTime } from 'commonMessages';
import { EventSchedulingTypeEnum } from 'core/evt-enums';

const makeSpecificDatesNodes = (nodes = []) =>
  nodes.reduce((acc, current) => {
    const date = _.get(current, 'date', 0);
    const startTime = _.get(current, 'startTime', 0);
    const matchedDateIndex = _.findIndex(acc, ['date', date]);
    const formattedDate = moment(date).format('D MMMM YYYY');

    if (matchedDateIndex > -1) {
      acc[matchedDateIndex].children.push({
        ...current,
        id: `${formattedDate}-${startTime}`,
        nodeLabel: startTime,
      });
    } else {
      acc.push({
        ...current,
        id: formattedDate,
        date,
        nodeLabel: formattedDate,
        children: [
          {
            ...current,
            id: `${formattedDate}-${startTime}`,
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
    const startTime = _.get(current, 'startTime', 0);

    const matchedWeekDayIndex = _.findIndex(acc, node => {
      const dayIsMatched =
        node.weekDay === weekDay && node.weekNumber === weekNumber;
      const allWeeksDayIsMatched =
        node.weekDay === weekDay && weekDaysOccurrence[weekDay] % 5 === 0; // Check if day exist in all 5 weeks
      return dayIsMatched || allWeeksDayIsMatched;
    });

    if (matchedWeekDayIndex > -1) {
      if (
        _.findIndex(acc[matchedWeekDayIndex].children, [
          'startTime',
          startTime,
        ]) === -1
      ) {
        acc[matchedWeekDayIndex].children.push({
          ...current,
          id: `${weekNumber}-${weekDay}-${startTime}`,
          nodeLabel: current.startTime,
          instanceId: current.id,
        });
      }
    } else {
      const nodeLabel =
        weekDaysOccurrence[current.weekDay] % 5 === 0
          ? makeWeekDaysLabel(intl, current, true)
          : makeWeekDaysLabel(intl, current, false);
      acc.push({
        ...current,
        nodeLabel,
        id: `${weekNumber}-${weekDay}`,
        children: [
          {
            ...current,
            id: `${weekNumber}-${weekDay}-${startTime}`,
            nodeLabel: startTime,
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
    const startTime = _.get(current, 'startTime', 0);
    const matchedWeekDayIndex = _.findIndex(acc, ['weekDay', weekDay]);

    if (matchedWeekDayIndex > -1) {
      acc[matchedWeekDayIndex].children.push({
        ...current,
        id: `${weekNumber}-${weekDay}-${startTime}`,
        nodeLabel: startTime,
      });
    } else {
      acc.push({
        ...current,
        nodeLabel: makeWeekDaysLabel(intl, current, true),
        id: `${weekNumber}-${weekDay}`,
        children: [
          {
            ...current,
            id: `${weekNumber}-${weekDay}-${startTime}`,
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
    return options.sort((a, b) => (moment(a.date).isAfter(b.date) ? 1 : -1));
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

const nodesBySchedulingType = (intl, nodes) => {
  switch (EventSchedulingTypeEnum.of(nodes[0].schedulingType)) {
    case EventSchedulingTypeEnum.SPECIFIC_DATES:
      return makeSpecificDatesNodes(nodes);
    case EventSchedulingTypeEnum.REGULAR:
      return makeRegularDatesNodes(intl, nodes);
    case EventSchedulingTypeEnum.EXHIBITION:
      return makeExhibitionDatesNodes(intl, nodes);
    default:
      return [];
  }
};

const getNodes = (intl, options) => {
  if (_.isEmpty(options)) return [];

  const sortedOptions = sortDateTimeOptions(options);
  const firstOption = sortedOptions[0];

  let formattedNodes;
  if (_.every(sortedOptions, ['schedulingType', firstOption.schedulingType])) {
    formattedNodes = nodesBySchedulingType(intl, options);
  } else {
    const separatedNodes = options.reduce(
      (acc, option) => {
        switch (EventSchedulingTypeEnum.of(option.schedulingType)) {
          case EventSchedulingTypeEnum.SPECIFIC_DATES:
            acc.specific.push(option);
            break;
          case EventSchedulingTypeEnum.REGULAR:
            acc.regular.push(option);
            break;
          default:
            break;
        }
        return acc;
      },
      { regular: [], specific: [] },
    );
    const formattedRegularNodes = _.isEmpty(separatedNodes.regular)
      ? []
      : nodesBySchedulingType(intl, separatedNodes.regular);
    const formattedSpecificNodes = _.isEmpty(separatedNodes.specific)
      ? []
      : nodesBySchedulingType(intl, separatedNodes.specific);
    formattedNodes = [...formattedRegularNodes, ...formattedSpecificNodes];
  }

  return formattedNodes;
};

const makeSelectedArray = (nodes = [], checked) =>
  nodes.reduce((nodesArr, node) => {
    const matchedCildrens = node.children.reduce((childrenArr, children) => {
      if (_.includes(checked, children.id)) {
        childrenArr.push(children.nodeLabel);
      }
      return childrenArr;
    }, []);
    if (!_.isEmpty(matchedCildrens)) {
      const childrenArr = matchedCildrens.join(', ');
      nodesArr.push(`${node.nodeLabel} (${childrenArr})`);
    }
    return nodesArr;
  }, []);

const reduceResult = (options = [], checked) => {
  const convertedCheckedIds = _.map(checked, item => {
    const splittedArr = _.split(item, '-');
    return splittedArr.length === 2
      ? { date: splittedArr[0], startTime: splittedArr[1] }
      : {
          weekNumber: splittedArr[0],
          weekDay: splittedArr[1],
          startTime: splittedArr[2],
        };
  });

  const weekDaysOccurrence = _.countBy(options, 'weekDay');

  return options.reduce((acc, option) => {
    const date = _.get(option, 'date', null);
    const startTime = _.get(option, 'startTime', 0);
    const weekDay = _.get(option, 'weekDay', 0);
    const weekNumber = _.get(option, 'weekNumber', 1); // 1 - due to possible difference in data format of options and input.value

    if (_.isNull(date)) {
      const isChecked = Boolean(
        _.find(convertedCheckedIds, checkedItem =>
          _.every([
            +checkedItem.weekNumber === weekNumber,
            +checkedItem.weekDay === weekDay,
            checkedItem.startTime === startTime,
          ]),
        ),
      );
      if (isChecked && weekDaysOccurrence[option.weekDay] % 5 === 0) {
        const fiveDays = _.filter(options, {
          weekDay: option.weekDay,
          startTime: option.startTime,
        });
        return [...acc, ...fiveDays];
      }
      return isChecked ? [...acc, option] : acc;
    }
    const isChecked = Boolean(
      _.find(
        convertedCheckedIds,
        checkedItem =>
          checkedItem.date === moment(date).format('D MMMM YYYY') &&
          checkedItem.startTime === startTime,
      ),
    );
    return isChecked ? [...acc, option] : acc;
  }, []);
};

const makeIds = value => {
  if (_.isEmpty(value)) return [];

  const date = _.get(value, 'date', null);
  const startTime = _.get(value, 'startTime', 0);
  const weekDay = _.get(value, 'weekDay', 0);
  const weekNumber = _.get(value, 'weekNumber', 1); // 1 - due to possible difference in data format of options and input.value

  return _.isNull(date)
    ? `${weekNumber}-${weekDay}-${startTime}`
    : `${moment(date).format('D MMMM YYYY')}-${startTime}`;
};

const getChecked = nodes => {
  const weekDaysOccurrence = _.countBy(nodes, 'weekDay');
  const fiveDaysExist = _.some(weekDaysOccurrence, day => day % 5 === 0);

  if (fiveDaysExist) {
    return nodes
      .reduce(
        (acc, node) =>
          !node.date &&
          _.some(acc, (
            accItem, // check if node day is one of five in row, but one of nodes can be with SPECIFIC_DATE type
          ) =>
            _.every([
              accItem.weekDay === node.weekDay,
              accItem.startTime === node.startTime,
              weekDaysOccurrence[node.weekDay] % 5 === 0,
            ]),
          )
            ? acc
            : [...acc, node],
        [],
      )
      .map(session => makeIds(session));
  }
  return nodes.map(session => makeIds(session));
};

export { getNodes, makeSelectedArray, reduceResult, getChecked };
