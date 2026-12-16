import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import _ from 'lodash';

import { eventActions } from 'services/api/actions';
import { makeSelectIsAuthenticated } from 'services/api/selectors';
import { showAuthModal } from 'containers/AuthUI';
import StarRating from 'components/StarRating';

const propTypes = {
  eventId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onRate: PropTypes.func.isRequired,
  onRateFallback: PropTypes.func.isRequired,

  rating: PropTypes.number,
  userVote: PropTypes.number,
  votesCount: PropTypes.number,
  readOnly: PropTypes.bool,
  disabled: PropTypes.bool,
};

const defaultProps = {
  rating: 0,
  userVote: 0,
  votesCount: 0,
  showCount: true,
  readOnly: false,
  disabled: false,
};

class EventStarRating extends React.PureComponent {
  render() {
    const {
      rating,
      votesCount,
      userVote,
      onRate,
      onRateFallback,
      readOnly,
      disabled,
    } = this.props;

    return (
      <StarRating
        rating={rating}
        votesCount={votesCount}
        vote={userVote}
        onRate={onRate}
        onRateFallback={disabled ? _.noop : onRateFallback}
        readOnly={disabled || readOnly}
      />
    );
  }
}

EventStarRating.propTypes = propTypes;
EventStarRating.defaultProps = defaultProps;

const selectIsAuthenticated = makeSelectIsAuthenticated();

function mapStateToProps(state, props) {
  const isAuthenticated = selectIsAuthenticated(state);

  return {
    readOnly: props.readOnly || !isAuthenticated,
  };
}

function mapDispatchToProps(dispatch, ownProps) {
  const { eventId } = ownProps;
  return {
    onRate: vote => dispatch(eventActions.rate(eventId, vote)),
    onRateFallback: () => dispatch(showAuthModal()),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(EventStarRating);
