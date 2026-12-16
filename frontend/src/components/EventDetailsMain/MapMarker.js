/* eslint-disable jsx-a11y/anchor-has-content */

import PropTypes from 'prop-types';

import React from 'react';
import './styles.scss';

function MapMarker({ locationUrl }) {
  return (
    <a
      styleName="marker"
      href={locationUrl}
      target="_blank"
      rel="noopener noreferrer"
    />
  );
}

MapMarker.propTypes = {
  locationUrl: PropTypes.string,
};

MapMarker.defaultProps = {
  locationUrl: '',
};

export default MapMarker;
