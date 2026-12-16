/**
 * CheckboxButton
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';

import './styles.scss';

class CheckboxButton extends React.Component {
  render() {
    const styleName = cx('label', {
      'label--checked': this.props.checked,
      'label--disabled': this.props.disabled || this.props.readOnly,
    });
    const id = this.props.id || this.props.name;
    return (
      <label
        htmlFor={id}
        styleName={styleName}
        className={this.props.className}
      >
        <input
          type={this.props.type}
          styleName="input"
          id={id}
          value={this.props.value}
          name={this.props.name}
          checked={this.props.checked}
          disabled={this.props.disabled || this.props.readOnly}
          readOnly={this.props.readOnly}
          onChange={this.props.onChange}
        />
        {this.props.label}
      </label>
    );
  }
}

CheckboxButton.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.node.isRequired,
  onChange: PropTypes.func.isRequired,

  type: PropTypes.oneOf(['checkbox', 'radio']),
  value: PropTypes.any,
  checked: PropTypes.bool,
  id: PropTypes.string,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  className: PropTypes.string,
};

CheckboxButton.defaultProps = {
  disabled: false,
  type: 'checkbox',
  value: null,
  checked: false,
  id: '',
  readOnly: false,
  className: null,
};

export default CheckboxButton;
