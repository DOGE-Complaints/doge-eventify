import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import ReactMediaQuery from 'react-responsive';

import { selectResponsiveDomain } from './selectors';

/* eslint-disable no-unused-vars, react/prop-types */
function MediaQuery({ responsive, dispatch, ...rest }) {
  const { fakeWidth } = responsive;
  const props = {
    ...rest,
    values: {
      deviceWidth: fakeWidth,
      width: fakeWidth,
    },
  };

  return <ReactMediaQuery {...props} />;
}

MediaQuery.propTypes = {
  responsive: PropTypes.object.isRequired,
};

export default connect(state => ({
  responsive: selectResponsiveDomain(state),
}))(MediaQuery);
