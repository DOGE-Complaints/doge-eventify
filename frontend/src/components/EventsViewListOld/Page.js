/**
 * EventsViewListPage
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import EventCard from 'components/EventCard';
import './styles.scss';

const propTypes = {
  items: PropTypes.arrayOf(PropTypes.object).isRequired,
  onSaveEvent: PropTypes.func.isRequired,

  onEventAgeCategoryClick: PropTypes.func,
  cols: PropTypes.number,
  openInNewTab: PropTypes.bool,
  showEventCardLocation: PropTypes.bool,
  showOrganiserTitleInCards: PropTypes.bool,
  onlyApprovedOrganiserTitle: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  onEventAgeCategoryClick: null,
  cols: 3,
  openInNewTab: false,
  showEventCardLocation: true,
  showOrganiserTitleInCards: false,
  onlyApprovedOrganiserTitle: false,
  isEmbedded: false,
};

function EventsViewListPage(props) {
  const {
    items,
    cols,
    onEventAgeCategoryClick,
    onSaveEvent,
    openInNewTab,
    isEmbedded,
    showEventCardLocation,
    showOrganiserTitleInCards,
    onlyApprovedOrganiserTitle,
  } = props;
  const rows = _.chunk(items, cols);
  const colWidth = `${100 / cols}%`;
  const colStyle = {
    width: colWidth,
    minWidth: colWidth,
    maxWidth: colWidth,
    flexBasis: colWidth,
    WebkitFlexBasis: colWidth,
  };

  return (
    <div>
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} styleName="events__list__row">
          {row.map((item, itemIndex) => {
            const instanceId = _.get(item, 'eventInstanceId') || itemIndex;
            const key = `${_.get(item, 'eventId')}-${instanceId}`;
            return (
              <div
                key={key}
                styleName="events__list__row__col"
                style={colStyle}
              >
                <EventCard
                  {...item}
                  showLocation={showEventCardLocation}
                  onAgeCategoryClick={onEventAgeCategoryClick}
                  onSaveEvent={onSaveEvent}
                  openInNewTab={openInNewTab}
                  withOrganiserTitle={showOrganiserTitleInCards}
                  onlyApprovedOrganiserTitle={onlyApprovedOrganiserTitle}
                  isEmbedded={isEmbedded}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

EventsViewListPage.propTypes = propTypes;
EventsViewListPage.defaultProps = defaultProps;

export default EventsViewListPage;
