/**
 * ViewModeSwitcher
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  onChange: PropTypes.func.isRequired,
  leftMessage: PropTypes.object.isRequired,
  rightMessage: PropTypes.object.isRequired,
  currentMode: PropTypes.string.isRequired,

  leftValue: PropTypes.string,
  rightValue: PropTypes.string,
};

const defaultProps = {
  leftValue: 'left',
  rightValue: 'right',
};

function ViewModeSwitcher(props) {
  const {
    currentMode,
    onChange,
    leftMessage,
    rightMessage,
    leftValue,
    rightValue,
  } = props;

  const onClick = e => {
    e.preventDefault();
    onChange(e.currentTarget.value);
  };

  const monthTogglerStyleName = cx('toggler toggler-left', {
    'toggler--active': currentMode === leftValue,
  });

  const listTogglerStyleName = cx('toggler toggler-right', {
    'toggler--active': currentMode === rightValue,
  });

  return (
    <div styleName="view-mode-switcher-container">
      <div styleName="view-mode-switcher-inner">
        <button
          type="button"
          styleName={monthTogglerStyleName}
          value={leftValue}
          onClick={onClick}
        >
          <FormattedMessage {...leftMessage} />
        </button>

        <button
          type="button"
          styleName={listTogglerStyleName}
          value={rightValue}
          onClick={onClick}
        >
          <FormattedMessage {...rightMessage} />
        </button>
      </div>
    </div>
  );
}

ViewModeSwitcher.propTypes = propTypes;
ViewModeSwitcher.defaultProps = defaultProps;

export default ViewModeSwitcher;
