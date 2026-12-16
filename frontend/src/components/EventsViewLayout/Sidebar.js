/**
 * EventsViewLayoutSidebar
 */

import PropTypes from 'prop-types';

import React from 'react';

import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
};

function EventsViewLayoutSidebar({ children }) {
  return <div styleName="sidebar">{children}</div>;
}

EventsViewLayoutSidebar.propTypes = propTypes;

export default EventsViewLayoutSidebar;
