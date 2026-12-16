/**
 * Alert
 */

import PropTypes from 'prop-types';
import React from 'react';
import _ from 'lodash';

import './styles.scss';

function Alert({ children, onDismiss, className, style }) {
  const showClose = _.isFunction(onDismiss);
  return (
    <div styleName="alert" className={className} style={style}>
      {showClose && (
        <button
          className="ei-icon ei-cross-bold"
          styleName="alert_close"
          onClick={onDismiss}
          type="button"
        />
      )}
      {children}
    </div>
  );
}

Alert.propTypes = {
  children: PropTypes.node.isRequired,

  onDismiss: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
};

Alert.defaultProps = {
  onDismiss: null,
  className: '',
  style: null,
};

export default Alert;
