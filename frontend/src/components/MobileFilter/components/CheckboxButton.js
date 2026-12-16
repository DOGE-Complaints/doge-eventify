/**
 * MobileFilterCheckboxButton
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import shortid from 'shortid';
import cx from 'classnames';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import '../styles.scss';

const propTypes = {
  label: PropTypes.oneOfType([messageShape, PropTypes.string]).isRequired,
  name: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,

  checked: PropTypes.bool,
  value: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.bool,
    PropTypes.number,
  ]),
  disabled: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  checked: false,
  value: '',
  disabled: false,
  className: null,
  style: null,
};

class MobileFilterCheckboxButton extends React.PureComponent {
  constructor(props) {
    super(props);

    this.checkboxId = `${props.name}-${shortid.generate()}`;
  }

  render() {
    const {
      className,
      style,
      label,
      onChange,
      checked,
      disabled,
      value,
      name,
    } = this.props;

    const styleName = cx('checkbox-button', {
      'checkbox-button--checked': checked,
      'checkbox-button--disabled': disabled,
    });

    const finalValue = value || name || checked;

    return (
      <label
        htmlFor={this.checkboxId}
        styleName={styleName}
        className={className}
        style={style}
      >
        <input
          type="checkbox"
          styleName="checkbox-button__input"
          id={this.checkboxId}
          name={name}
          onChange={onChange}
          value={finalValue}
          checked={checked}
          disabled={disabled}
        />
        {_.isObject(label) ? <FormattedMessage {...label} /> : label}
      </label>
    );
  }
}

MobileFilterCheckboxButton.propTypes = propTypes;
MobileFilterCheckboxButton.defaultProps = defaultProps;

export default MobileFilterCheckboxButton;
