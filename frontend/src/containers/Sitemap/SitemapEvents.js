/**
 * SitemapEvents
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import Link from 'containers/Link';
import filterQueryEncoder from 'containers/EventsView/filterQueryEncoder';
import EventsList from './components/EventsList';
import messages from './messages';
import './styles.scss';

const propTypes = {
  loadEvents: PropTypes.func.isRequired,

  pathParams: PropTypes.object,
  selectedCity: PropTypes.object,
  events: PropTypes.array,
  eventsHeaders: PropTypes.object,
  limit: PropTypes.number,
};

const defaultProps = {
  pathParams: {},
  selectedCity: null,
  events: [],
  eventsHeaders: {},
  limit: 12,
};

class SitemapEvents extends React.PureComponent {
  renderFilterButton = () => {
    const { pathParams, selectedCity } = this.props;
    const formatId = [parseInt(_.get(pathParams, 'format'), 10)];
    const tagId = [parseInt(_.get(pathParams, 'tag'), 10)];
    const filterValues = {
      cityId: _.isEmpty(selectedCity) ? '' : selectedCity.id,
      formatId,
      tags: tagId,
    };
    const link = `/events?filter=${filterQueryEncoder.stringify(filterValues)}`;

    return (
      <Link to={link} buttonStyle="primary" styleName="button">
        <FormattedMessage {...messages.moreFilters} />
      </Link>
    );
  };

  render() {
    const { events, loadEvents, eventsHeaders, limit } = this.props;

    return (
      <div>
        <span styleName="desc">
          <FormattedMessage {...messages.desc} />
        </span>
        <br />

        {this.renderFilterButton()}

        <EventsList
          events={events}
          eventsHeaders={eventsHeaders}
          loadEvents={loadEvents}
          limit={limit}
        />
      </div>
    );
  }
}

SitemapEvents.propTypes = propTypes;
SitemapEvents.defaultProps = defaultProps;

export default SitemapEvents;
