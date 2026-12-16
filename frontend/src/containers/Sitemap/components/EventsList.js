import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import Translate from 'containers/Translate';
import Link from 'containers/Link';
import Pagination from 'components/Pagination';
import eventsViewMessages from 'containers/EventsView/messages';
import getEventUrl from 'shared/getEventUrl';

import './styles.scss';

const propTypes = {
  loadEvents: PropTypes.func.isRequired,

  events: PropTypes.arrayOf(PropTypes.object),
  eventsHeaders: PropTypes.object,
  limit: PropTypes.number,
};

const defaultProps = {
  events: [],
  eventsHeaders: {},
  limit: 12,
};

class EventsList extends React.Component {
  renderPagination() {
    const { events, eventsHeaders, limit, loadEvents } = this.props;
    const showPaging = eventsHeaders.totalPages > 1;

    return (
      showPaging && (
        <Pagination
          loadItemsByPage={loadEvents}
          limit={limit}
          currentPage={eventsHeaders.page}
          currentCount={eventsHeaders.count}
          currentNumberOfItems={events.length}
          totalPages={eventsHeaders.totalPages}
          totalItems={eventsHeaders.totalEvents}
        />
      )
    );
  }

  renderEvent = (event, index) => {
    const { eventId, title, description, cover, address, place } = event;
    let mediaHost = '';
    if (process.env.NODE_ENV === 'development') {
      mediaHost = 'https://dev.eventifyapp.com';
    }
    const coverSrc = mediaHost + cover.replace('{{size}}', '/sm');
    const linkUrl = getEventUrl(event);

    return (
      <div key={`${eventId}-${index}`} styleName="event">
        <Link to={linkUrl} target="_blank">
          <img src={coverSrc} alt="" styleName="event__image" />
        </Link>

        <div styleName="event__desc">
          {_.map(title, (translation, lang) => (
            <div key={lang}>
              <Link to={linkUrl} target="_blank" styleName="event__desc__title">
                {`${lang.toUpperCase()}, ${translation}`}
              </Link>
              <div styleName="event__desc__description">{`${lang.toUpperCase()}, ${
                description[lang]
              }`}</div>
              <div>
                {place && <Translate value={place.title} />} {address}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  render() {
    const { events } = this.props;

    return (
      <div styleName="events">
        {_.isEmpty(events) ? (
          <FormattedMessage {...eventsViewMessages.emptyList} />
        ) : (
          events.map((event, index) => this.renderEvent(event, index))
        )}

        {this.renderPagination()}
      </div>
    );
  }
}

EventsList.propTypes = propTypes;
EventsList.defaultProps = defaultProps;

export default EventsList;
