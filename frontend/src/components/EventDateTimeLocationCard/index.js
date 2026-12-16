/**
 * EventDateTimeLocationCard
 */

import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import _ from 'lodash';

import Link from 'containers/Link';
import Icon from 'components/Icon';
import Translate from 'containers/Translate';
import ProgressiveImg from 'components/ProgressiveImg';
import getEventUrl from 'shared/getEventUrl';

import styles from './styles.scss';

const coverSizes = ['lg', 'md', 'sm'];

const propTypes = {
  eventId: PropTypes.number.isRequired,
  eventInstanceId: PropTypes.number.isRequired,
  date: PropTypes.string.isRequired,
  cover: PropTypes.string.isRequired,
  onExportToCalendar: PropTypes.func.isRequired,
  onSaveEvent: PropTypes.func.isRequired,
  events: PropTypes.array.isRequired,
  eventDetails: PropTypes.object.isRequired,

  openInNewTab: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  openInNewTab: false,
  isEmbedded: false,
};

function EventDateTimeLocationCard(props) {
  const {
    cover,
    date,
    events,
    eventDetails,
    style,
    onExportToCalendar,
    onSaveEvent,
    openInNewTab,
    isEmbedded,
  } = props;
  const formattedDate = `${moment(date, 'YYYY-MM-DD').format(
    'dddd D MMMM YYYY',
  )}`;
  let mediaHost = '';
  if (process.env.NODE_ENV === 'development') {
    mediaHost = 'https://dev.eventifyapp.com';
  }
  const coverImages = coverSizes.map(size => ({
    src: mediaHost + cover.replace('{{size}}', `/card-${size}`),
    size,
  }));
  const coverTinySrc = mediaHost + cover.replace('{{size}}', '/tiny');
  const locations = _.get(eventDetails, 'locations') || [];
  let linkUrl = getEventUrl(eventDetails);
  if (isEmbedded) {
    linkUrl = `${linkUrl}?isEmbedded=1`;
  }
  const Element = openInNewTab ? 'a' : Link;
  const target = openInNewTab ? '_blank' : null;
  const to = openInNewTab ? null : linkUrl;
  const href = openInNewTab ? linkUrl : null;

  return (
    <Element
      to={to}
      href={href}
      target={target}
      styleName="container"
      style={style}
    >
      <div styleName="image-wrap">
        <ProgressiveImg
          styleName="image"
          imgClassName={styles.image__element}
          images={coverImages}
          tinySrc={coverTinySrc}
        />
      </div>

      <div styleName="desc">
        <div styleName="datetime">{formattedDate}</div>

        {locations.map(loc => {
          const locationHaveTodayEvents = _.some(events, [
            'locationId',
            loc.id,
          ]);
          if (!locationHaveTodayEvents) return null;

          let times = _.filter(events, ['locationId', loc.id]).map(
            ({ startsAt }) => startsAt.slice(0, -3),
          );
          times = _.uniq(times).join(', ');
          const placeTitle = _.get(loc, 'place.title');
          const address = _.get(loc, 'address.address');
          return (
            <div styleName="location" key={loc.id}>
              <div styleName="location__time">{times}</div>
              <div>
                {placeTitle && (
                  <div>
                    <b>
                      <Translate value={placeTitle} />
                    </b>
                  </div>
                )}
                {address}
              </div>
            </div>
          );
        })}
      </div>

      <div styleName="actions">
        <Icon
          source="fa"
          name={['far', 'calendar-plus']}
          fontSize="18px"
          color="green"
          onClick={onExportToCalendar}
          button
        />
        <Icon
          name="bookmark"
          fontSize="18px"
          color="green"
          onClick={onSaveEvent}
          button
        />
      </div>
    </Element>
  );
}

EventDateTimeLocationCard.propTypes = propTypes;
EventDateTimeLocationCard.defaultProps = defaultProps;

export default EventDateTimeLocationCard;
