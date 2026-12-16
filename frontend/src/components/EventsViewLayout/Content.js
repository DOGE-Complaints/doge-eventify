/**
 * EventsViewLayoutContent
 */

import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
  wide: PropTypes.bool,
};

const defaultProps = {
  wide: false,
};

function EventsViewLayoutContent({ wide, children }) {
  const styleName = cx('content', {
    'content--wide': wide,
  });

  return <div styleName={styleName}>{children}</div>;
}

EventsViewLayoutContent.propTypes = propTypes;
EventsViewLayoutContent.defaultProps = defaultProps;

export default EventsViewLayoutContent;
