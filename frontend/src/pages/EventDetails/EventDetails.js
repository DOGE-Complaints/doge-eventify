/**
 *
 * EventDetails
 */

import React from 'react';
import { connect } from 'react-redux';
import Helmet from 'react-helmet';
import { createSelector } from 'reselect';
import _ from 'lodash';
import moment from 'moment';

import EvtConfig from 'core/evt-config';
import { push, replace } from 'core/router';
import { actions as modalAction } from 'containers/ModalProvider';
import { withTranslate } from 'containers/Translate';
import { makeSelectLocation } from 'core/router';
import FeatureComingSoonModal from 'components/FeatureComingSoonModal';
import { Grid } from 'components/Grid';
import GoBackButton from 'components/GoBackButton';
import ComponentLoading from 'core/components/ComponentLoading';
import EventDetailsIntro from 'components/EventDetailsIntro';
import EventDetailsMain from 'components/EventDetailsMain';
import { getNearestInstance } from 'services/api/actions';
import {
  makeSelectAllHolidayBreaks,
  makeSelectEvent,
  makeSelectTags,
  makeSelectAllContacts,
  makeSelectAllUrls,
  makeSelectMedia,
} from 'services/api/selectors';
import './styles.scss';

export class EventDetails extends React.Component {
  componentDidMount() {
    const { loadEvent, event, eventId } = this.props;
    if (!event && eventId) loadEvent(eventId).then(this.handleEventLoad);
  }

  handleEventLoad = resp => {
    const { replaceToNotFoundPage } = this.props;
    const hasError = _.get(resp, 'error', false);
    const eventNotFound = _.get(resp, 'payload.status', null) === 404;
    const eventNotPublished = !_.get(
      resp,
      'payload.rawResponse.published',
      false,
    );
    if ((hasError && eventNotFound) || eventNotPublished) {
      replaceToNotFoundPage();
    }
  };

  renderDetails() {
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
      translate,
      holidayBreaks,
      pathname,
      isEmbedded,
      ogImage,
    } = this.props;
    const metaTitle = _.truncate(translate(event.title), { length: 100 });
    const metaDesc = _.truncate(translate(event.description), { length: 200 });
    const meta = [
      { name: 'description', content: metaDesc },
      { property: 'og:title', content: metaTitle },
      { property: 'og:description', content: metaDesc },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: ogImage },
      { property: 'og:url', content: `${EvtConfig.stage.origin}${pathname}` },
      { property: 'og:site_name', content: 'Eventify life' },
    ];

    return (
      <Grid maxWidth={1128} styleName="container">
        <Helmet title={metaTitle} meta={meta} />
        {isEmbedded && <GoBackButton styleName="go-back-button" />}
        <EventDetailsIntro
          cover={cover}
          date={currentInstance.date}
          startsAt={currentInstance.startsAt}
          duration={currentInstance.duration}
          tags={tags}
          schedulingType={event.schedulingType}
          showMoreSessionsLink={_.size(event.instances) > 1}
          urls={urls}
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
          onExportToCalendar={this.props.showFeatureModal}
          onSaveEvent={this.props.showFeatureModal}
          onShareEvent={this.props.showFeatureModal}
          holidayBreaks={holidayBreaks}
          isEmbedded={isEmbedded}
        />
      </Grid>
    );
  }

  render() {
    const { event, currentInstance } = this.props;

    return (
      <div>
        {_.isObject(event) && !_.isEmpty(event) && !_.isNil(currentInstance) ? (
          this.renderDetails()
        ) : (
          <ComponentLoading fullPage />
        )}
      </div>
    );
  }
}

EventDetails.propTypes = {};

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

const ogImageSelector = createSelector(
  makeSelectMedia(),
  eventSelector,
  (media, event) => {
    if (media && event) {
      const cover = _.get(media, event.coverMediaId);
      const detailsImg = _.get(cover, ['links', 'details']);
      return (
        _.get(detailsImg, 'sm') ||
        _.get(detailsImg, 'md') ||
        _.get(detailsImg, 'xs')
      );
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

const makeSelectIsEmbeddedOptionFromLocation = () =>
  createSelector(makeSelectLocation(), location => {
    const isEmbedded = _.get(location, 'query.isEmbedded', null);

    return !_.isEmpty(isEmbedded);
  });

function mapStateToProps(state, props) {
  return {
    event: eventSelector(state, props),
    tags: tagsSelector(state, props),
    contacts: contactsSelector(state, props),
    urls: urlsSelector(state, props),
    media: mediaSelector(state, props),
    cover: coverSelector(state, props),
    ogImage: ogImageSelector(state, props),
    currentInstance: currentInstanceSelector(state, props),
    date: dateSelector(state, props),
    prices: pricesSelector(state, props),
    holidayBreaks: holidayBreaksSelector(state, props),
    isEmbedded: makeSelectIsEmbeddedOptionFromLocation()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadEvent(eventId) {
      if (eventId) {
        return dispatch(getNearestInstance(eventId));
      }
    },
    showFeatureModal: () =>
      dispatch(
        modalAction.showModal({
          component: FeatureComingSoonModal,
        }),
      ),
    pushLocation: to => dispatch(push(to)),
    replaceToNotFoundPage: () => dispatch(replace('/404')),
    replaceToNearestInstance: eventId =>
      dispatch(replace(`/details/${eventId}`)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  withTranslate(EventDetails),
);
