/**
 * SelectEventsListItem
 */

import React from 'react';
import PropTypes from 'prop-types';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  injectIntl,
  intlShape,
} from 'react-intl';
import { connect } from 'react-redux';
import _ from 'lodash';
import moment from 'moment';
import cx from 'classnames';

import { EventSchedulingTypeEnum, ReviewStatusEnum } from 'core/evt-enums';
import Translate from 'containers/Translate';
import Link from 'containers/Link';
import Icon from 'components/Icon';
import ReviewStatusBadge from 'components/ReviewStatusBadge';
import { actionsMessages, phrases, words } from 'commonMessages';
import getEventUrl from 'shared/getEventUrl';
import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  event: PropTypes.object.isRequired,
  intl: intlShape.isRequired,
};

const defaultProps = {};

const findRegularInstanceByDay = (day, instances) =>
  instances.find(({ weekDay, weekNumber }) => {
    if (weekDay) {
      const dayWeekDay = day.isoWeekday();
      const dayWeekNumber = Math.ceil(day.date() / 7);
      return _.every([
        _.eq(weekDay, dayWeekDay),
        !_.isNumber(weekNumber) || _.eq(weekNumber, dayWeekNumber),
      ]);
    }
    return false;
  });

const getNearSpecificEventInstances = ({ instances }) => {
  const now = moment().startOf('day');
  const result = instances
    .filter(inst => {
      const parsedDate = moment(inst.date, 'YYYY-MM-DD');
      return parsedDate.isValid() && parsedDate.isSameOrAfter(now);
    })
    .slice(0, 3);
  return {
    instances: _.sortBy(result, o => moment(o.date, 'YYYY-MM-DD')),
    itsAll: result.length === instances.length,
  };
};

const getNearRegularEventInstances = ({ dateTo, instances }) => {
  let result = [];
  const now = moment().startOf('day');
  const lastDate = (dateTo
    ? moment(dateTo, 'YYYY-MM-DD')
    : moment().add(1, 'years')
  ).startOf('day');

  for (let day = now; day.diff(lastDate, 'days') <= 0; day.add(1, 'days')) {
    const instance = findRegularInstanceByDay(day, instances);
    if (instance) {
      result = result.concat({ ...instance, date: day.format('YYYY-MM-DD') });
    }
    if (result.length >= 3) {
      return {
        instances: _.sortBy(result, o => moment(o.date, 'YYYY-MM-DD')),
        itsAll: result.length < 3,
      };
    }
  }
  return {
    instances: _.sortBy(result, o => moment(o.date, 'YYYY-MM-DD')),
    itsAll: result.length < 3,
  };
};

const getNearEventInstancesSessions = event => {
  const { instances } = event;
  return _.slice(instances, 0, 2)
    .filter(({ date, startsAt }) =>
      _.every([_.isString(date), _.isString(startsAt)]),
    )
    .map(({ date, startsAt }) => {
      const formatedDate = moment(date, 'YYYY-MM-DD').format('DD/MM/YYYY');
      return `${formatedDate} ${startsAt.slice(0, -3)}`;
    });
};

const getNearRegularEventInstancesSessions = event => {
  const { instances } = event;
  const byWeekDay = _.groupBy(instances, 'weekDay');
  return _.slice(_.keys(byWeekDay), 0, 2).map(weekDay => {
    const group = byWeekDay[weekDay];
    return `${moment(weekDay, 'E').format('ddd')}: ${group.length}`;
  });
};

const getNearEventInstancesLinks = ({ event }) => {
  const { schedulingType, dateFrom, dateTo, instances } = event;
  const schedulingTypeEnum = EventSchedulingTypeEnum.enumValueOf(
    schedulingType,
  );
  const derivedInstances =
    schedulingTypeEnum === EventSchedulingTypeEnum.SPECIFIC_DATES
      ? getNearSpecificEventInstances({ dateFrom, dateTo, instances })
      : getNearRegularEventInstances({ dateFrom, dateTo, instances });
  const origin = window.location.origin;
  const links = derivedInstances.instances.map(instance => {
    const relative = getEventUrl(instance);
    return {
      relative,
      absolute: `${origin}${relative}`,
    };
  });
  return {
    links,
    itsAll: derivedInstances.itsAll,
  };
};

function SelectEventsListItem({
  event,
  onClick,
  checked = false,
  intl: { formatMessage },
}) {
  const { id, published, title, coverMediaId, media } = event;

  const cover = _.find(media, ['id', coverMediaId]);
  const coverUrl = _.get(cover, 'url');
  const { links, itsAll } = getNearEventInstancesLinks({ event });
  const { schedulingType } = event;
  const schedulingTypeEnum = EventSchedulingTypeEnum.enumValueOf(
    schedulingType,
  );
  const isSpecificDates =
    schedulingTypeEnum === EventSchedulingTypeEnum.SPECIFIC_DATES;
  const sessions = isSpecificDates
    ? getNearEventInstancesSessions(event)
    : getNearRegularEventInstancesSessions(event);
  const eventStyleNames = cx('event', {
    'event--checked': checked,
  });

  return (
    <div
      styleName={eventStyleNames}
      onClick={() => {
        onClick(id);
      }}
    >
      <div styleName="event__inner">
        <div
          styleName="event__cover"
          style={{ backgroundImage: `url("${coverUrl}")` }}
        />

        <div styleName="event__desc">
          <div styleName="event__title">
            <Translate value={title} />
          </div>
          {sessions.map(date => (
            <div styleName="event__near__instance" key={date}>
              {date}
              {!isSpecificDates && (
                <span>
                  {' '}
                  <FormattedMessage {...words.sessions} />
                </span>
              )}
            </div>
          ))}
        </div>

        {checked && (
          <div styleName="event__checked">
            <Icon name="check-circle" fontSize="16px" />
          </div>
        )}
      </div>
    </div>
  );
}

SelectEventsListItem.propTypes = propTypes;
SelectEventsListItem.defaultProps = defaultProps;

export default injectIntl(SelectEventsListItem);
