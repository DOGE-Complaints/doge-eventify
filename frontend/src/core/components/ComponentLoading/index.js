/**
 * ComponentLoading
 */

import React from 'react';
import PropTypes from 'prop-types';

import Spinner from 'core/components/Spinner';

const baseStyle = {
  width: '100%',
  height: '100%',
  background: 'rgba(255,255,255,0.6)',
  display: 'flex',
  flexFlow: 'row nowrap',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 100,
};

const fullPageStyle = {
  ...baseStyle,
  position: 'absolute',
  left: 0,
  top: 0,
  right: 0,
  bottom: 0,
  margin: 'auto',
  height: 'auto',
};

const getStyle = ({ minHeight, minWidth, fullPage, style }) => {
  let returnValue = {};

  if (fullPage) {
    returnValue = fullPageStyle;
  } else {
    returnValue = {
      ...baseStyle,
      minHeight,
      minWidth,
    };
  }

  if (style) {
    returnValue = {
      ...returnValue,
      ...style,
    };
  }

  return returnValue;
};

function ComponentLoading(props) {
  return (
    <div style={getStyle(props)}>
      <Spinner theme="basic" />
    </div>
  );
}

ComponentLoading.propTypes = {
  minHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  minWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  fullPage: PropTypes.bool,
  style: PropTypes.object,
};

ComponentLoading.defaultProps = {
  minHeight: '100%',
  minWidth: null,
  fullPage: false,
  style: {},
};

export default ComponentLoading;
