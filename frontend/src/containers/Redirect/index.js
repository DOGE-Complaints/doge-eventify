/**
 *
 * Redirect
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { routerActions } from 'core/router';

const propTypes = {
  dispatch: PropTypes.func.isRequired,
  to: PropTypes.oneOfType([PropTypes.string, PropTypes.object]).isRequired,
  push: PropTypes.bool,
};

const defaultProps = {
  push: false,
};

export class Redirect extends React.PureComponent {
  componentDidMount() {
    this.perform();
  }

  perform() {
    const { push, to, dispatch } = this.props;

    if (push) {
      dispatch(routerActions.push(to));
    } else {
      dispatch(routerActions.replace(to));
    }
  }

  render() {
    return null;
  }
}

Redirect.propTypes = propTypes;
Redirect.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    dispatch,
  };
}

export default connect(null, mapDispatchToProps)(Redirect);
