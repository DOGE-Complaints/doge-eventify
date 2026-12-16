/**
 *
 * PreviewDialog
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { getNearestInstance } from 'services/api/actions';
import {
  makeSelectEvent,
  makeSelectMedia,
  makeSelectTags,
} from 'services/api/selectors';
import Icon from 'components/Icon';
import Button from 'components/Button';
import ModalDialog from 'components/ModalDialog';
import { Tabs, TabList, Tab, TabPanel } from 'components/Tabs';
import ComponentLoading from 'core/components/ComponentLoading';
import EventDetailsPreview from 'containers/EventDetailsPreview';
import PlainCard from 'components/EventCard/PlainCard';
import { actionsMessages, words } from 'commonMessages';
import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  loadEvent: PropTypes.func.isRequired,

  eventId: PropTypes.number,
  event: PropTypes.object,
  currentInstance: PropTypes.object,
  cover: PropTypes.string,
  tags: PropTypes.array,
  prices: PropTypes.array,
};

const defaultProps = {
  eventId: null,
  event: null,
  currentInstance: null,
  cover: '',
  tags: [],
  prices: [],
};

class PreviewDialog extends React.PureComponent {
  componentDidMount() {
    const { loadEvent, eventId } = this.props;

    if (eventId) loadEvent(eventId);
  }

  renderCards = () => {
    const { event, currentInstance, tags, prices, cover } = this.props;
    const fullInstance = { ...event, ...currentInstance, cover, tags, prices };

    return (
      <div styleName="cards">
        <div styleName="card-container">
          <PlainCard {...fullInstance} isPreview />
        </div>
        <div styleName="card-container">
          <PlainCard {...fullInstance} extended isPreview />
        </div>
      </div>
    );
  };

  renderContent = view => {
    const { event, currentInstance, eventId } = this.props;

    return (
      <div styleName="content">
        {_.isObject(event) && !_.isEmpty(event) && !_.isNil(currentInstance) ? (
          view === 'details' ? (
            <EventDetailsPreview eventId={eventId} />
          ) : (
            this.renderCards()
          )
        ) : (
          <ComponentLoading fullPage />
        )}
      </div>
    );
  };

  render() {
    const { hideModal, style } = this.props;

    return (
      <ModalDialog
        style={style}
        hideModal={hideModal}
        theme="light"
        styleName="dialog"
        withoutPaddings
        withScrollbar
      >
        <div styleName="inner">
          <Icon
            name="cross"
            containerClassName={styles['close-icon-container']}
            styleName="close-icon"
            color="inherit"
            fontSize="22px"
            onClick={hideModal}
            button
          />

          <Tabs defaultIndex={0}>
            <TabList>
              <Tab>
                <FormattedMessage {...words.details} />
              </Tab>
              <Tab>
                <FormattedMessage {...words.cards} />
              </Tab>
            </TabList>

            <TabPanel>{this.renderContent('details')}</TabPanel>
            <TabPanel>{this.renderContent('cards')}</TabPanel>
          </Tabs>
        </div>

        <div styleName="footer">
          <FormattedMessage {...messages.previewAlert} />
          <Button type="success" onClick={hideModal} size="medium">
            <FormattedMessage {...actionsMessages.closeText} />
          </Button>
        </div>
      </ModalDialog>
    );
  }
}

PreviewDialog.propTypes = propTypes;
PreviewDialog.defaultProps = defaultProps;

const eventIdSelector = (state, props) => props.eventId;

const eventSelector = (state, props) => {
  const eventId = eventIdSelector(state, props);
  return makeSelectEvent(eventId)(state);
};

const currentInstanceSelector = createSelector(
  eventSelector,
  event => (event ? _.get(event, 'instance', null) : null),
);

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

const coverSelector = createSelector(
  makeSelectMedia(),
  eventSelector,
  (media, event) => {
    if (media && event) {
      const cover = _.get(media, event.coverMediaId, null);

      return cover
        ? `/media/organisers/${event.organiserId}/${
            cover.id
          }/conversions{{size}}.jpg`
        : null;
    }
    return null;
  },
);

function mapStateToProps(state, props) {
  return {
    event: eventSelector(state, props),
    currentInstance: currentInstanceSelector(state, props),
    tags: tagsSelector(state, props),
    prices: pricesSelector(state, props),
    cover: coverSelector(state, props),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadEvent(eventId) {
      if (eventId) {
        return dispatch(getNearestInstance(eventId));
      }
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(PreviewDialog);
