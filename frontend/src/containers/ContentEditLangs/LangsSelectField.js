/**
 *
 * LangsSelectField
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';

import { makeSelectLangs } from './selectors';

class LangsSelectField extends React.Component {
  UNSAFE_componentWillMount() {
    const { input } = this.props;
    input.onChange(this.props.langs);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { input } = this.props;
    if (nextProps.langs !== input.value) {
      input.onChange(nextProps.langs);
    }
  }

  render() {
    return <input type="hidden" name={this.props.input.name} />;
  }
}

LangsSelectField.propTypes = {
  langs: PropTypes.array.isRequired,
  input: PropTypes.object.isRequired,
};

export default connect(
  state => ({
    langs: makeSelectLangs()(state),
  }),
  null,
)(LangsSelectField);
