/**
 *
 * UIFlagStorageProvider
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import session from 'shared/session';
import {
  makeSelectUIFlags,
  makeSelectInitializedFromServer,
} from './selectors';
import { initFlags } from './actions';

const propTypes = {
  initFlags: PropTypes.func.isRequired,
  uiFlags: PropTypes.object,
  initializedFromServer: PropTypes.bool,
};

const defaultProps = {
  uiFlags: {},
  initializedFromServer: false,
};

class UIFlagStorageProvider extends React.PureComponent {
  componentDidMount() {
    const { initFlags, initializedFromServer } = this.props;

    if (!initializedFromServer) {
      initFlags(session.get('uiFlags'));
    }
  }

  componentDidUpdate(prevProps) {
    const { uiFlags } = this.props;

    if (!_.isEqual(uiFlags, prevProps.uiFlags)) {
      session.set('uiFlags', uiFlags);
    }
  }

  render() {
    return null;
  }
}

UIFlagStorageProvider.propTypes = propTypes;
UIFlagStorageProvider.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  uiFlags: makeSelectUIFlags(),
  initializedFromServer: makeSelectInitializedFromServer(),
});

const mapDispatchToProps = dispatch => ({
  initFlags: flags => dispatch(initFlags(flags)),
});

export default connect(mapStateToProps, mapDispatchToProps)(
  UIFlagStorageProvider,
);
