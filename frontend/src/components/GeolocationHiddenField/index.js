/**
 * GeolocationHiddenField
 */

import PropTypes from 'prop-types';

import React from 'react';
import { geolocated, geoPropTypes } from 'react-geolocated';
import _ from 'lodash';

const propTypes = {
  input: PropTypes.object.isRequired,
  ...geoPropTypes,
};

const getCoordsStringFromProps = props => {
  const point = [
    _.get(props, ['coords', 'latitude']),
    _.get(props, ['coords', 'longitude']),
  ].join(',');
  return `(${point})`;
};

class GeolocationHiddenField extends React.PureComponent {
  UNSAFE_componentWillReceiveProps(nextProps) {
    const coords = getCoordsStringFromProps(this.props);
    const nextCoords = getCoordsStringFromProps(nextProps);
    if (coords !== nextCoords) {
      this.props.input.onChange(nextCoords);
    }
  }

  render() {
    const { value, name } = this.props.input;
    return <input name={name} type="hidden" value={value} />;
  }
}

GeolocationHiddenField.propTypes = propTypes;

export default geolocated()(GeolocationHiddenField);
