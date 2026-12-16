/**
 * EventsViewLayoutHeader
 */

import PropTypes from 'prop-types';

import React from 'react';

import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
};

function EventsViewLayoutHeader({ children }) {
  return <div styleName="header">{children}</div>;
}

EventsViewLayoutHeader.propTypes = propTypes;

export default EventsViewLayoutHeader;
