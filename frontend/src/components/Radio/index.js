/**
 * Radio
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import Label from 'components/Label';
import './styles.scss';

class Radio extends React.Component {
  handleChange = e => {
    this.props.onChange(e.target.value);
  };

  render() {
    const labelStyleName = cx('label', `label--${this.props.labelPosition}`, {
      'label--checked': this.props.checked,
      'label--disabled': this.props.disabled,
    });
    const iconStyleName = cx('icon', {
      'icon--checked': this.props.checked,
      'icon--disabled': this.props.disabled,
    });

    return (
      <label
        htmlFor={`${this.props.name}__${this.props.value}`}
        styleName={labelStyleName}
      >
        <input
          type="radio"
          styleName="input"
          id={`${this.props.name}__${this.props.value}`}
          name={this.props.name}
          value={this.props.value}
          checked={this.props.checked}
          onChange={this.handleChange}
          disabled={this.props.disabled}
        />
        <span styleName={iconStyleName} />
        <Label
          tagName="span"
          fontWeight="normal"
          position={this.props.labelPosition}
        >
          {this.props.label}
        </Label>
      </label>
    );
  }
}

Radio.propTypes = {
  label: PropTypes.node.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  labelPosition: PropTypes.oneOf(['top', 'left', 'right', 'bottom']),
  disabled: PropTypes.bool,
};

Radio.defaultProps = {
  labelPosition: 'right',
  disabled: false,
};

export default Radio;
