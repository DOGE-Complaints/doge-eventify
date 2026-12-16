/**
 * Button
 */

import PropTypes from 'prop-types';

import React from 'react';
import cx from 'classnames';
import _ from 'lodash';

import styles from './styles.scss';

class Button extends React.Component {
  render() {
    const {
      type,
      onClick,
      value,
      children,
      className,
      theme,
      wide,
      submit,
      disabled,
      inheritStyle,
      size,
      ...restProps
    } = this.props;

    const buttonType = submit ? 'submit' : 'button';
    const styleName = cx(`btn-${type}`, `btn--theme-${theme}`, {
      'btn--wide': wide,
      'btn--inherit': inheritStyle,
      'btn--size-xs': size === 'x-small',
      'btn--size-sm': size === 'small',
      'btn--size-md': size === 'medium',
      'btn--size-lg': size === 'large',
    });
    const dataAttrs = _.pickBy(restProps, (v, k) => _.startsWith(k, 'data-'));

    return (
      <button
        type={buttonType}
        styleName={styleName}
        disabled={disabled}
        onClick={onClick}
        className={className}
        value={value}
        {...dataAttrs}
      >
        {children}
      </button>
    );
  }
}

Button.propTypes = {
  onClick: PropTypes.func,
  submit: PropTypes.bool,
  type: PropTypes.oneOf(['default', 'primary', 'success', 'info', 'warning']),
  disabled: PropTypes.bool,
  wide: PropTypes.bool,
  children: PropTypes.node,
  className: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  theme: PropTypes.oneOf(['fill', 'outline']),
  inheritStyle: PropTypes.bool,
  size: PropTypes.oneOf(['auto', 'x-small', 'small', 'medium', 'large']),
};

Button.defaultProps = {
  onClick: _.noop,
  type: 'default',
  submit: false,
  disabled: false,
  wide: false,
  children: null,
  className: '',
  value: null,
  theme: 'fill',
  inheritStyle: false,
  size: 'auto',
};

export { styles };
export default Button;
