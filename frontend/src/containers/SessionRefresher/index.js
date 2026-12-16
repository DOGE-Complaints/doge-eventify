/**
 *
 * SessionRefresher
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import Visibility from 'visibilityjs';
import { refreshToken, updateToken } from 'services/api/actions';
import { makeSelectToken } from 'services/api/selectors';
import jwt from 'shared/jwt';

const propTypes = {
  token: PropTypes.string,
  refreshToken: PropTypes.func.isRequired,
  updateToken: PropTypes.func.isRequired,
  tokenExpirationDate: PropTypes.instanceOf(Date),
  isTokenExpired: PropTypes.bool,
};

const defaultProps = {
  token: null,
  tokenExpirationDate: null,
  isTokenExpired: null,
};

const FIVE_MIN = 5 * 60 * 1000;
const MAX_TIMEOUT_DELAY = 2147483647;

class SessionRefresher extends React.Component {
  constructor(props) {
    super(props);

    this.refreshTimer = null;
  }

  componentDidMount() {
    // on initial render get the most up-to-date refresh token
    this.refreshSession();

    // when token changes in other tab
    window.addEventListener('storage', e => {
      const { key, newValue } = e;
      if (key === 'token') {
        this.props.updateToken(newValue);
      }
    });

    // when stale tabs come back into focus, attempt refresh as well
    Visibility.change(() => {
      if (!Visibility.hidden()) {
        this.refreshSession();
      }
    });
  }

  componentDidUpdate() {
    // if the component gets a new session, it will update, and the timer needs to restart
    this.startRefreshTimer();
  }

  startRefreshTimer() {
    clearTimeout(this.refreshTimer);
    const { tokenExpirationDate } = this.props;
    // set up the refresh timer but defend against potentially too low timeouts
    const when = Math.min(
      Math.max((tokenExpirationDate - Date.now()) * 0.9, FIVE_MIN),
      MAX_TIMEOUT_DELAY,
    );
    this.refreshTimer = setTimeout(() => this.refreshSession(), when);
  }

  refreshSession() {
    if (this.props.token && !this.props.isTokenExpired) {
      this.props.refreshToken();
    }
  }

  render() {
    return null;
  }
}

SessionRefresher.propTypes = propTypes;
SessionRefresher.defaultProps = defaultProps;

const tokenExpirationDateSelector = createSelector(
  makeSelectToken(),
  token => (token ? jwt.getTokenExpirationDate(token) : null),
);
const isTokenExpiredSelector = createSelector(
  makeSelectToken(),
  token => (token ? jwt.isTokenExpired(token) : null),
);

function mapStateToProps(state) {
  return {
    token: makeSelectToken()(state),
    tokenExpirationDate: tokenExpirationDateSelector(state),
    isTokenExpired: isTokenExpiredSelector(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    refreshToken: () => dispatch(refreshToken()),
    updateToken: token => dispatch(updateToken(token)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(SessionRefresher);
