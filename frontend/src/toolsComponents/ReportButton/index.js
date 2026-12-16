/**
 *
 * ReportButton
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';

export class ReportButton extends React.PureComponent {
  render() {
    return <div />;
  }
}

ReportButton.propTypes = {
  state: PropTypes.object.isRequired,
};

const mapStateToProps = state => state;

export default connect(mapStateToProps)(ReportButton);
