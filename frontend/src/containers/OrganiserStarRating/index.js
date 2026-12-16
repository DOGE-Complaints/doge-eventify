/**
 * OrganiserStarRating
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import _ from 'lodash';

import ComponentLoading from 'core/components/ComponentLoading';
import { organiserActions } from 'services/api/actions';
import StarRating from 'components/StarRating';

const propTypes = {
  organiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    .isRequired,
  loadOrganiserById: PropTypes.func.isRequired,
  rateOrganiser: PropTypes.func.isRequired,
};
const defaultProps = {};

export class OrganiserStarRating extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      organiser: null,
      error: false,
    };
  }

  componentDidMount() {
    const { organiserId, loadOrganiserById } = this.props;

    loadOrganiserById(organiserId).then(({ payload, error }) => {
      if (error) {
        this.setState({
          error: true,
        });
      }

      this.setState({
        organiser: payload.rawResponse,
      });
    });
  }

  onRate = vote => {
    const { organiserId, rateOrganiser } = this.props;

    rateOrganiser(organiserId, vote).then(({ payload, error }) => {
      if (!error) {
        this.setState({
          organiser: payload.rawResponse,
        });
      }
    });
  };

  onRateFallback = () => {
    // TODO: request login if user is not logged in
  };

  render() {
    const { organiser, error } = this.state;

    if (!organiser) return <ComponentLoading />;

    if (error) return <span>error while fetching rating :(</span>;

    const rating = _.get(organiser, 'rating');
    const votesCount = _.get(organiser, 'votesCount');
    const userVote = _.get(organiser, ['vote', 'vote']);

    return (
      <StarRating
        rating={rating}
        votesCount={votesCount}
        vote={userVote}
        onRate={this.onRate}
        onRateFallback={this.onRateFallback}
      />
    );
  }
}

OrganiserStarRating.propTypes = propTypes;
OrganiserStarRating.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    loadOrganiserById(id) {
      return dispatch(organiserActions.loadById(id));
    },

    rateOrganiser(id, vote) {
      if (id) {
        return dispatch(organiserActions.rate(id, vote));
      } else {
        return Promise.reject(
          new Error('organiserId required for update rating'),
        );
      }
    },
  };
}

export default connect(null, mapDispatchToProps)(OrganiserStarRating);
