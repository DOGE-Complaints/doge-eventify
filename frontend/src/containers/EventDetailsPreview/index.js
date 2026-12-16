/**
 *
 * EventDetailsPreview
 */

import React from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import _ from 'lodash';
import moment from 'moment';

import EventDetailsIntro from 'components/EventDetailsIntro';
import EventDetailsMain from 'components/EventDetailsMain';
import {
  makeSelectAllHolidayBreaks,
  makeSelectEvent,
  makeSelectTags,
  makeSelectAllContacts,
  makeSelectAllUrls,
  makeSelectMedia,
  makeSelectIsAuthenticated,
} from 'services/api/selectors';

export class EventDetailsPreview extends React.Component {
  render() {
    const {
      event,
      cover,
      tags,
      date,
      currentInstance,
      prices,
      contacts,
      urls,
      media,
      holidayBreaks,
      locations,
    } = this.props;

    return (
      <div>
        <EventDetailsIntro
          cover={cover}
          date={currentInstance.date}
          startsAt={currentInstance.startsAt}
          duration={currentInstance.duration}
          tags={tags}
          schedulingType={event.schedulingType}
          showMoreSessionsLink={_.size(event.instances) > 1}
          locations={locations}
          urls={urls}
          isPreview
        />
        <EventDetailsMain
          tags={tags}
          prices={prices}
          contacts={contacts}
          urls={urls}
          currentInstance={currentInstance}
          media={media}
          date={date}
          event={event}
          holidayBreaks={holidayBreaks}
          ratingReadOnly
          isPreview
        />
      </div>
    );
  }
}

EventDetailsPreview.propTypes = {};

const eventIdSelector = (state, props) => props.eventId;

const eventSelector = (state, props) => {
  const eventId = eventIdSelector(state, props);
  return makeSelectEvent(eventId)(state);
};

const tagsSelector = createSelector(
  makeSelectTags(),
  eventSelector,
  (tags, event) => {
    let result = [];
    if (event && tags) {
      const eventTagsIds = _.get(event, 'tags', []);
      result = eventTagsIds
        .map(tagId => _.get(tags, tagId))
        .filter(t => !_.isNil(t));
    }
    return result;
  },
);

const contactsSelector = createSelector(
  makeSelectAllContacts(),
  eventSelector,
  (contacts, event) => {
    let result = [];
    if (event && contacts) {
      const eventContactsIds = _.get(event, 'contacts', []);
      result = eventContactsIds
        .map(contactId => _.get(contacts, contactId))
        .filter(t => !_.isNil(t));
    }
    return result;
  },
);

const urlsSelector = createSelector(
  makeSelectAllUrls(),
  eventSelector,
  (urls, event) => {
    let result = [];
    if (event && urls) {
      const eventUrlsIds = _.get(event, 'urls', []);
      result = eventUrlsIds
        .map(urlId => _.get(urls, urlId))
        .filter(t => !_.isNil(t));
    }
    return result;
  },
);

const mediaSelector = createSelector(
  makeSelectMedia(),
  eventSelector,
  (media, event) => {
    let result = [];
    if (event && media) {
      const eventMediaIds = _.get(event, 'media', []);
      result = eventMediaIds
        .map(mediaId => _.get(media, mediaId))
        .filter(t => !_.isNil(t));
    }
    return result;
  },
);

const coverSelector = createSelector(
  makeSelectMedia(),
  eventSelector,
  (media, event) => {
    if (media && event) {
      const cover = _.get(media, event.coverMediaId);
      const defaultSrcset = [
        {
          src: _.get(cover, 'url'),
        },
      ];
      const detailsImages = _.get(cover, ['links', 'details']);
      const thumbImages = _.get(cover, ['links', 'thumb']);
      const sourceImages = _.isArray(detailsImages)
        ? thumbImages
        : detailsImages;
      const srcset = _.map(sourceImages, (src, size) => ({
        src,
        size,
      }));
      return _.isEmpty(srcset) ? defaultSrcset : _.sortBy(srcset, 'size');
    }
    return null;
  },
);

const currentInstanceSelector = createSelector(
  eventSelector,
  event => (event ? _.get(event, 'instance', null) : null),
);

const pricesSelector = createSelector(
  currentInstanceSelector,
  eventSelector,
  (instance, event) => {
    const priceGroup = _.get(event, 'priceGroups', []).find(
      group => group.id === _.get(instance, 'priceGroupId'),
    );
    return _.get(priceGroup, 'prices', []);
  },
);

const locationsSelector = createSelector(eventSelector, event =>
  _.get(event, 'locations', []),
);

const holidayBreaksSelector = createSelector(
  eventSelector,
  makeSelectAllHolidayBreaks(),
  (event, holidayBreaks) => {
    const now = moment();
    const holidays = _.get(event, 'holidayBreaks', [])
      .map(id => _.get(holidayBreaks, id))
      .filter(_.isObject);
    return _.orderBy(holidays, 'fromDate').filter(({ toDate }) =>
      moment(toDate, 'YYYY-MM-DD').isSameOrAfter(now),
    );
  },
);

const dateSelector = createSelector(currentInstanceSelector, instance =>
  _.get(instance, 'date'),
);

function mapStateToProps(state, props) {
  return {
    event: eventSelector(state, props),
    tags: tagsSelector(state, props),
    contacts: contactsSelector(state, props),
    urls: urlsSelector(state, props),
    media: mediaSelector(state, props),
    cover: coverSelector(state, props),
    currentInstance: currentInstanceSelector(state, props),
    date: dateSelector(state, props),
    prices: pricesSelector(state, props),
    holidayBreaks: holidayBreaksSelector(state, props),
    isAuthenticated: makeSelectIsAuthenticated()(state),
    locations: locationsSelector(state, props),
  };
}

export default connect(mapStateToProps)(EventDetailsPreview);
