/**
 * UserEventsList
 */

import PropTypes from 'prop-types';

import React from 'react';
import SimpleTooltip from 'components/SimpleTooltip';
import ListItem from './ListItem';
import './styles.scss';

const propTypes = {
  events: PropTypes.arrayOf(PropTypes.object),
};

const defaultProps = {
  events: [],
};

function UserEventsList({ events }) {
  return (
    <div styleName="list">
      {events.map(event => <ListItem key={event.id} event={event} />)}

      <SimpleTooltip id="listitem-modal" />
    </div>
  );
}

UserEventsList.propTypes = propTypes;
UserEventsList.defaultProps = defaultProps;

export default UserEventsList;
