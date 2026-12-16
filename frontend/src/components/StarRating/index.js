/**
 * StarRating
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import { actionsMessages, words } from 'commonMessages';
import Icon from 'components/Icon';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  onRate: PropTypes.func.isRequired,
  onRateFallback: PropTypes.func.isRequired,

  rating: PropTypes.number,
  vote: PropTypes.number,
  votesCount: PropTypes.number,
  readOnly: PropTypes.bool,
};

const defaultProps = {
  rating: 0,
  vote: 0,
  votesCount: 0,
  readOnly: false,
};

class StarRating extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      indexOver: null,
    };
  }

  handleStarClick = e => {
    e.preventDefault();
    if (this.props.readOnly) return;

    const starIndex = _.toNumber(e.currentTarget.value);
    return this.props.onRate(starIndex);
  };

  handleStarMouseMove = index => {
    if (this.state.indexOver !== index) {
      this.setState({
        indexOver: index,
      });
    }
  };

  handleStarsMouseLeave = () => {
    this.setState({
      indexOver: null,
    });
  };

  renderStars = (rating, readOnly = true) => {
    const { indexOver } = this.state;
    const roundedRating = Math.round(rating);
    const visibleRating = readOnly ? roundedRating : indexOver || roundedRating;
    const onMouseLeave = readOnly ? null : this.handleStarsMouseLeave;
    return (
      <div styleName="stars" onMouseLeave={onMouseLeave}>
        {_.range(1, 6).map(starIndex => {
          const styleName = cx('stars__star', {
            'stars__star--filled': starIndex <= visibleRating,
            'stars__star--clickable': !readOnly,
          });
          const onClick = readOnly ? null : this.handleStarClick;
          const onMouseMove = readOnly
            ? null
            : () => {
                this.handleStarMouseMove(starIndex);
              };
          return (
            <button
              key={starIndex}
              value={starIndex}
              type="button"
              styleName={styleName}
              onClick={onClick}
              onMouseMove={onMouseMove}
              name="rating"
            >
              <Icon name="star" fontSize="14px" color="inherit" />
            </button>
          );
        })}
      </div>
    );
  };

  render() {
    const {
      rating,
      votesCount,
      vote,
      readOnly,
      onRateFallback,
      intl,
    } = this.props;
    const countText = `${votesCount} ${intl
      .formatMessage(words.ratings)
      .toLowerCase()}`;
    const rateStyleName = cx('rate', {
      'rate--read-only': readOnly,
    });
    const onClick = readOnly ? onRateFallback : null;

    return (
      <div styleName="container">
        {this.renderStars(rating, true)}

        <div styleName="count">{countText}</div>

        <div styleName={rateStyleName}>
          <button type="button" styleName="rate__btn" onClick={onClick}>
            <FormattedMessage {...actionsMessages.rateText} />
          </button>
          <div styleName="rate__stars-wrap">
            <div styleName="rate__stars">
              {this.renderStars(vote, false)}
              <div styleName="rate__stars__vote">{vote || '—'}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

StarRating.propTypes = propTypes;
StarRating.defaultProps = defaultProps;

export default injectIntl(StarRating);
