/**
 *
 * OrganiserFollowButton
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import { createSelector } from 'reselect';
import { push } from 'core/router';
import _ from 'lodash';

import Button from 'components/Button';
import Translate from 'containers/Translate';
import { actionsMessages } from 'commonMessages';
import { messageShape } from 'core/evt-prop-types';
import { notificationsEvents } from 'core/notifications';
import { organiserActions } from 'services/api/actions';
import {
  makeSelectOrganisers,
  makeSelectIsAuthenticated,
} from 'services/api/selectors';
import {
  addFollowQueue as addFollowQueueAction,
  removeFollowQueue as removeFollowQueueAction,
} from './actions';
import { makeSelectQueue } from './selectors';
import messages from './messages';

const propTypes = {
  organiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    .isRequired,
  organiserTitle: PropTypes.object.isRequired,
  follow: PropTypes.func.isRequired,
  unfollow: PropTypes.func.isRequired,
  requestLogin: PropTypes.func.isRequired,
  addFollowQueue: PropTypes.func.isRequired,
  removeFollowQueue: PropTypes.func.isRequired,
  loadOrganiser: PropTypes.func.isRequired,

  isAuthenticated: PropTypes.bool,
  isFollow: PropTypes.bool,
  followQueue: PropTypes.array,
  message: messageShape,
  activeMessage: messageShape,
  onlySubscribeText: PropTypes.bool,
  className: PropTypes.string,
};

const defaultProps = {
  isAuthenticated: false,
  isFollow: false,
  followQueue: [],
  message: actionsMessages.followMe,
  activeMessage: actionsMessages.unfollow,
  onlySubscribeText: false,
  className: '',
};

export class OrganiserFollowButton extends React.PureComponent {
  UNSAFE_componentWillMount() {
    const {
      isAuthenticated,
      followQueue,
      organiserId,
      removeFollowQueue,
      loadOrganiser,
    } = this.props;

    loadOrganiser(organiserId);

    if (isAuthenticated && _.includes(followQueue, organiserId)) {
      this.follow();
      removeFollowQueue(organiserId);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const needFollow = _.every([
      !this.props.isAuthenticated,
      nextProps.isAuthenticated,
      _.includes(nextProps.followQueue, nextProps.organiserId),
    ]);

    if (needFollow) {
      this.follow();
      this.props.removeFollowQueue(nextProps.organiserId);
    }
  }

  handleClick = () => {
    const { isAuthenticated, requestLogin, isFollow, organiserId } = this.props;
    if (!isAuthenticated) {
      return requestLogin(organiserId);
    }

    return (isFollow ? this.unfollow : this.follow)();
  };

  follow = () => {
    const { follow, organiserId } = this.props;

    return follow(organiserId).then(this.showFollowNotification);
  };

  unfollow = () => {
    const { unfollow, organiserId } = this.props;

    return unfollow(organiserId).then(this.showUnfollowNotification);
  };

  showFollowNotification = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: this.renderOnFollowMessage(),
      allowHtml: true,
      dismissAfter: 2000,
    });

    return Promise.resolve();
  };

  showUnfollowNotification = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: this.renderOnUnfollowMessage(),
      allowHtml: true,
      dismissAfter: 2000,
    });

    return Promise.resolve();
  };

  renderOnFollowMessage = () => {
    const { organiserTitle } = this.props;
    return (
      <FormattedMessage
        {...messages.onFollowNotification}
        values={{
          organiser: <Translate value={organiserTitle} />,
        }}
      />
    );
  };

  renderOnUnfollowMessage = () => {
    const { organiserTitle } = this.props;
    return (
      <FormattedMessage
        {...messages.onUnfollowNotification}
        values={{
          organiser: <Translate value={organiserTitle} />,
        }}
      />
    );
  };

  renderSubscribeToUpdatesLink = () => {
    const { isFollow, className } = this.props;
    return isFollow ? null : (
      <button type="button" onClick={this.handleClick} className={className}>
        <FormattedMessage {...actionsMessages.subscribeToUpdates} />
      </button>
    );
  };

  render() {
    const { isFollow, message, activeMessage, onlySubscribeText } = this.props;
    const theme = isFollow ? 'outline' : 'fill';
    const msg = isFollow ? activeMessage : message;
    return onlySubscribeText ? (
      this.renderSubscribeToUpdatesLink()
    ) : (
      <Button type="primary" theme={theme} onClick={this.handleClick} wide>
        <FormattedMessage {...msg} />
      </Button>
    );
  }
}

OrganiserFollowButton.propTypes = propTypes;
OrganiserFollowButton.defaultProps = defaultProps;

const isFollowSelector = createSelector(
  (state, props) => props.organiserId,
  makeSelectIsAuthenticated(),
  makeSelectOrganisers(),
  (organiserId, isAuthenticated, organisers) => {
    if (!organiserId || !isAuthenticated) return false;

    return _.get(organisers, [organiserId, 'follow'], false);
  },
);

function mapStateToProps(state, props) {
  return {
    isFollow: isFollowSelector(state, props),
    isAuthenticated: makeSelectIsAuthenticated()(state),
    followQueue: makeSelectQueue()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    requestLogin: id => {
      const pushToLoginAction = push({
        pathname: '/login',
        state: {
          from: _.get(window, ['location', 'pathname']),
        },
      });

      dispatch(addFollowQueueAction(id));
      return dispatch(pushToLoginAction);
    },
    addFollowQueue: id => dispatch(addFollowQueueAction(id)),
    removeFollowQueue: id => dispatch(removeFollowQueueAction(id)),
    follow: id => dispatch(organiserActions.follow(id)),
    unfollow: id => dispatch(organiserActions.unfollow(id)),
    loadOrganiser: id => dispatch(organiserActions.loadById(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  OrganiserFollowButton,
);
