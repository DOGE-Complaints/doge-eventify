import PropTypes from 'prop-types';
import React from 'react';
import _ from 'lodash';

function Handle({
  className,
  vertical,
  offset,
  value,
  showValue,
  formatValue,
}) {
  const style = vertical ? { bottom: `${offset}%` } : { left: `${offset}%` };
  return (
    <div className={className} style={style}>
      {showValue && (
        <div className={`${className}-val`}>{formatValue(value)}</div>
      )}
    </div>
  );
}

Handle.propTypes = {
  className: PropTypes.string,
  vertical: PropTypes.bool,
  offset: PropTypes.number,
  value: PropTypes.any,
  showValue: PropTypes.bool,
  formatValue: PropTypes.func,
};

Handle.defaultProps = {
  className: '',
  vertical: true,
  offset: 0,
  value: null,
  showValue: true,
  formatValue: _.identity,
};

export default Handle;
