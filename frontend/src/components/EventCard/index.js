/**
 * EventCard
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import CardAnimator from 'components/CardAnimator';
import PlainEventCard from './PlainCard';

const propTypes = {
  ...PlainEventCard.propTypes,
  expandable: PropTypes.bool,
};

const defaultProps = {
  ...PlainEventCard.defaultProps,
  expandable: true,
};

class EventCard extends React.PureComponent {
  renderContainer = ({ extended, style, extendedStyle }) => {
    const props = {
      ..._.omit(this.props, ['expandable']),
      extended,
      style,
      extendedStyle,
    };

    return <PlainEventCard {...props} />;
  };

  render() {
    return this.props.expandable ? (
      <CardAnimator>{this.renderContainer}</CardAnimator>
    ) : (
      this.renderContainer({ extended: false })
    );
  }
}

EventCard.propTypes = propTypes;
EventCard.defaultProps = defaultProps;

export default EventCard;
