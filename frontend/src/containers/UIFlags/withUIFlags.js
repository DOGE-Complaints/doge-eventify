import { connect } from 'react-redux';

import { makeSelectUIFlags } from './selectors';
import * as actions from './actions';

function mapStateToProps(state) {
  return {
    UIFlags: makeSelectUIFlags()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    setUIBoolFlag: flagName => dispatch(actions.setBoolFlag(flagName)),
    removeUIBoolFlag: flagName => dispatch(actions.removeBoolFlag(flagName)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps);
