/**
 * UserEventsListItem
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

import EvtConfig from 'core/evt-config';
import { EventSchedulingTypeEnum, ReviewStatusEnum } from 'core/evt-enums';
import {
  events as modalEvents,
  actions as modalAction,
} from 'containers/ModalProvider';
import SimpleTooltip from 'components/SimpleTooltip';
import Translate from 'containers/Translate';
import Link from 'containers/Link';
import Icon from 'components/Icon';
import DeleteEventDialog from 'components/DeleteEventDialog';
import DuplicateEventDialog from 'components/DuplicateEventDialog';
import ReviewStatusBadge from 'components/ReviewStatusBadge';
import { actionsMessages, phrases, words } from 'commonMessages';
import getEventUrl from 'shared/getEventUrl';

import ListItemModal from './ListItemModal';
import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  event: PropTypes.object.isRequired,
  intl: intlShape.isRequired,
  showDeleteEventDialog: PropTypes.func.isRequired,
  showDuplicateEventDialog: PropTypes.func.isRequired,
};
const defaultProps = {};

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

function UserEventsListItem({
  event,
  intl: { formatMessage },
  showDeleteEventDialog,
  showDuplicateEventDialog,
}) {
  const {
    id,
    status,
    published,
    title,
    createdAt,
    updatedAt,
    creator,
    updater,
    coverMediaId,
    media,
    locations = [],
  } = event;

  const cover = _.find(media, ['id', coverMediaId]);
  const originCoverUrl = _.get(cover, 'url');
  const coverUrl = _.get(cover, ['links', 'card', 'sm'], originCoverUrl);
  const createdAtFormatted = moment(createdAt, 'YYYY-MM-DD').format(
    'DD/MM/YYYY',
  );
  const updatedAtFormatted = moment(updatedAt, 'YYYY-MM-DD').format(
    'DD/MM/YYYY',
  );
  const createdBy = creator ? creator.email : null;
  const updatedBy = updater ? updater.email : createdBy;
  const eventLink = getEventUrl(event);
  let absoluteEventLink = `${EvtConfig.stage.origin}${eventLink}`;
  if (process.browser) {
    absoluteEventLink = `${window.location.origin}${eventLink}`;
  }

  const links = [
    {
      relative: eventLink,
      absolute: absoluteEventLink,
    },
  ];

  const editEventTooltip = formatMessage(actionsMessages.editEvent);
  const deleteEventTooltip = formatMessage(actionsMessages.deleteEvent);
  const duplicateEventTooltip = formatMessage(actionsMessages.duplicateEvent);
  const shareEventTooltip = formatMessage(actionsMessages.shareEvent);

  const { schedulingType } = event;
  const schedulingTypeEnum = EventSchedulingTypeEnum.enumValueOf(
    schedulingType,
  );
  const isSpecificDates =
    schedulingTypeEnum === EventSchedulingTypeEnum.SPECIFIC_DATES;
  const sessions = isSpecificDates
    ? getNearEventInstancesSessions(event)
    : getNearRegularEventInstancesSessions(event);
  const onDeleteEvent = () => showDeleteEventDialog(event.id);
  const onDuplicateEvent = () => showDuplicateEventDialog(event.id);

  /* eslint-disable react/prop-types */
  const showModal = () =>
    modalEvents.showModal({
      children: ({ hideModal }) => (
        <ListItemModal
          links={links}
          hideModal={hideModal}
          formatMessage={formatMessage}
          showCaption
        />
      ),
      titleIntl: messages.linksModalTitle,
      size: 'medium',
      withoutPaddings: true,
    });
  /* eslint-enable react/prop-types */

  return (
    <div styleName="event">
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

        <div styleName="event__locations">
          {locations.map(loc => {
            const locTitle = _.omitBy(loc.title, _.isNil);
            return (
              <div styleName="event__locations__item" key={loc.id}>
                <Icon
                  name="pin"
                  color="green"
                  fontSize="16px"
                  containerClassName={styles.event__locations__item__icon}
                />
                {!_.isEmpty(locTitle) ? (
                  <Translate value={locTitle} />
                ) : (
                  <span>{loc.address.address}</span>
                )}
              </div>
            );
          })}
        </div>

        <div styleName="event__created-by">
          {updatedAt ? (
            <div>
              <FormattedHTMLMessage
                {...phrases.updatedByWithDate}
                values={{
                  user: updatedBy,
                  date: updatedAtFormatted,
                }}
              />
            </div>
          ) : (
            <div>
              <FormattedHTMLMessage
                {...phrases.createdByWithDate}
                values={{
                  user: createdBy,
                  date: createdAtFormatted,
                }}
              />
            </div>
          )}
        </div>

        <div styleName="event__status">
          <ReviewStatusBadge status={status} published={published} />
        </div>
      </div>

      <div styleName="event__hover">
        <Link to={`/edit-event/${id}`} styleName="event__hover__edit-btn">
          <FormattedMessage {...actionsMessages.editEvent} />
        </Link>

        <div styleName="event__hover__actions">
          <Link to={`/edit-event/${id}`} styleName="event__hover__actions__btn">
            <span
              data-for="listitem"
              data-tip={editEventTooltip}
              styleName="event__hover__actions__btn__icon"
            >
              <Icon name="pen-alt" color="inherit" fontSize="16px" />
            </span>
          </Link>

          <button
            type="button"
            onClick={onDuplicateEvent}
            styleName="event__hover__actions__btn"
          >
            <span
              data-for="listitem"
              data-tip={duplicateEventTooltip}
              styleName="event__hover__actions__btn__icon"
            >
              <Icon name="duplicate" color="inherit" fontSize="16px" />
            </span>
          </button>

          <button
            type="button"
            onClick={onDeleteEvent}
            styleName="event__hover__actions__btn"
          >
            <span
              data-for="listitem"
              data-tip={deleteEventTooltip}
              styleName="event__hover__actions__btn__icon"
            >
              <Icon name="trash-alt" color="inherit" fontSize="16px" />
            </span>
          </button>

          {event.status === ReviewStatusEnum.APPROVED.name &&
            event.published && (
              <button
                type="button"
                styleName="event__hover__actions__btn"
                onClick={showModal}
              >
                <span
                  data-for="listitem"
                  data-tip={shareEventTooltip}
                  styleName="event__hover__actions__btn__icon"
                >
                  <Icon name="share-bold" color="inherit" fontSize="16px" />
                </span>
              </button>
            )}
        </div>

        <SimpleTooltip id="listitem" />
      </div>
    </div>
  );
}

UserEventsListItem.propTypes = propTypes;
UserEventsListItem.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    showDeleteEventDialog: eventId =>
      dispatch(
        modalAction.showModal({
          component: DeleteEventDialog,
          eventId,
        }),
      ),
    showDuplicateEventDialog: eventId =>
      dispatch(
        modalAction.showModal({
          component: DuplicateEventDialog,
          eventId,
        }),
      ),
  };
}

export default connect(null, mapDispatchToProps)(
  injectIntl(UserEventsListItem),
);
