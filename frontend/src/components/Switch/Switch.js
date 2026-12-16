/**
 * Switch
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import './styles.scss';

class Switch extends React.PureComponent {
  handleChange = e => {
    const { disabled, onChange } = this.props;

    if (!disabled) {
      onChange(e);
    }
  };

  render() {
    const { name, value, checked, disabled, label } = this.props;

    const labelStyleNames = cx('label', {
      'label--disabled': disabled,
      'label--active': checked,
    });

    const handleStyleNames = cx('handle', {
      'handle--disabled': disabled,
      'handle--active': checked,
    });

    const inputProps = {
      type: 'checkbox',
      disabled,
      id: name,
      name,
      value,
      checked,
      onChange: this.handleChange,
    };

    return (
      <label htmlFor={name} styleName={labelStyleNames}>
        <input {...inputProps} styleName="input" />

        <span styleName="switcher">
          <span styleName="track">
            <span styleName={handleStyleNames} />
          </span>
        </span>

        {label && <span styleName="label-text">{label}</span>}
      </label>
    );
  }
}

Switch.propTypes = {
  name: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
  checked: PropTypes.bool,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  label: PropTypes.node,
};

Switch.defaultProps = {
  disabled: false,
  checked: false,
  value: '',
  name: '',
  label: '',
};

export default Switch;
