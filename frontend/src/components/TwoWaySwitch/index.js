/**
 * TwoWaySwitch
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';
import cx from 'classnames';

import { messageShape } from 'core/evt-prop-types';
import './styles.scss';

class TwoWaySwitch extends React.PureComponent {
  handleChange = e => {
    e.preventDefault();
    const { value, leftValue, rightValue, disabled, onChange } = this.props;
    const buttonValue = e.currentTarget.value;

    if (!disabled) {
      let newValue;
      if (buttonValue === 'center') {
        newValue = value === leftValue ? rightValue : leftValue;
      } else {
        newValue = buttonValue;
      }

      onChange(newValue);
    }
  };

  render() {
    const {
      value,
      disabled,
      leftValue,
      rightValue,
      leftLabel,
      rightLabel,
    } = this.props;

    const handleStyleNames = cx('handle', {
      'handle--left': value === leftValue,
      'handle--right': value === rightValue,
    });

    const trackStyleNames = cx('track', {
      'track--disabled': disabled,
    });

    return (
      <div>
        <button
          type="button"
          value={leftValue}
          onClick={this.handleChange}
          styleName="text-button"
        >
          {_.isObject(leftLabel) ? (
            <FormattedMessage {...leftLabel} />
          ) : (
            leftLabel
          )}
        </button>

        <button
          type="button"
          styleName="switcher"
          value="center"
          onClick={this.handleChange}
        >
          <span styleName={trackStyleNames}>
            <span styleName={handleStyleNames} />
          </span>
        </button>

        <button
          type="button"
          value={rightValue}
          onClick={this.handleChange}
          styleName="text-button"
        >
          {_.isObject(rightLabel) ? (
            <FormattedMessage {...rightLabel} />
          ) : (
            rightLabel
          )}
        </button>
      </div>
    );
  }
}

TwoWaySwitch.propTypes = {
  onChange: PropTypes.func.isRequired,

  value: PropTypes.string,
  disabled: PropTypes.bool,
  leftLabel: PropTypes.oneOfType([PropTypes.node, messageShape]),
  leftValue: PropTypes.string,
  rightLabel: PropTypes.oneOfType([PropTypes.node, messageShape]),
  rightValue: PropTypes.string,
};

TwoWaySwitch.defaultProps = {
  disabled: false,
  value: null,
  leftLabel: '',
  leftValue: 'left',
  rightLabel: '',
  rightValue: 'right',
};

export default TwoWaySwitch;
