/**
 * TextFieldWrapper
 */

import PropTypes from 'prop-types';

import React from 'react';
import { isNumber, isFunction, isObject } from 'lodash';
import cx from 'classnames';
import TextareaAutosize from 'react-textarea-autosize';

import LightTooltip from 'components/LightTooltip';

import styles from './styles.scss';

class TextFieldWrapper extends React.PureComponent {
  refContainer = container => {
    this.containerElement = container;
  };

  render() {
    const {
      active,
      invalid,
      valid,
      disabled,
      readOnly,
      placeholder,
      className,
      fluid,
      size,
      alignValue,
      icon,
      iconPosition,
      style,
      elementHeight,
      children,
      tooltip,
      readOnlyClearStyle,
    } = this.props;

    const styleName = cx('field', {
      'field--active': active,
      'field--invalid': invalid,
      'field--valid': valid,
      'field--disabled': disabled,
      'field--read-only': readOnly,
      'field--read-only-clear': readOnly && readOnlyClearStyle,
      'field--fluid': fluid,
      'field--size-xs': size === 'xs',
      'field--size-sm': size === 'sm',
      'field--size-md': size === 'md',
      'field--align-val-left': alignValue === 'left',
      'field--align-val-center': alignValue === 'center',
      'field--align-val-right': alignValue === 'right',
    });
    const fieldStyle = isNumber(size) ? { ...style, width: size } : style;

    const child = React.Children.only(children);
    const childClassNames = cx(styles.field__element, {
      [styles.field__element_input]: child.type === 'input',
      [styles.field__element_textarea]:
        child.type === TextareaAutosize || child.type === 'textarea',
    });
    const childWithProps = React.cloneElement(child, {
      className: childClassNames,
    });

    const showIcon = Boolean(icon);
    const iconPositionBefore = iconPosition === 'before';

    const elementContainerStyleName = cx('field__element_container', {
      'field__element_container--after': iconPositionBefore,
    });

    const placeholderStyleName = cx('field__placeholder', {
      'field__placeholder--input': child.type === 'input',
    });
    const placeHolderStyle = elementHeight ? { height: elementHeight } : null;

    const iconStyleName = cx('field__icon', {
      'field__icon--before': iconPositionBefore,
    });

    return (
      <div
        ref={this.refContainer}
        styleName={styleName}
        className={className}
        style={fieldStyle}
      >
        <div styleName={elementContainerStyleName}>
          {childWithProps}
          {placeholder && (
            <div styleName={placeholderStyleName} style={placeHolderStyle}>
              {placeholder}
            </div>
          )}
        </div>

        {showIcon && (
          <div styleName={iconStyleName}>
            {isFunction(icon) ? icon() : icon}
          </div>
        )}

        {isObject(tooltip) && (
          <LightTooltip
            {...tooltip}
            target={this.containerElement}
            container={this.containerElement}
            show={active}
          />
        )}
      </div>
    );
  }
}

export const TextFieldDisplayPropTypes = {
  fluid: PropTypes.bool,
  size: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.oneOf(['xs', 'sm', 'md']),
  ]),
  alignValue: PropTypes.oneOf(['left', 'center', 'right']),
  icon: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
  iconPosition: PropTypes.oneOf(['before', 'after']),
};

TextFieldWrapper.propTypes = {
  children: PropTypes.element.isRequired,
  active: PropTypes.bool,
  invalid: PropTypes.bool,
  valid: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  placeholder: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  className: PropTypes.string,
  style: PropTypes.object,
  elementHeight: PropTypes.number,
  readOnlyClearStyle: PropTypes.bool,
  ...TextFieldDisplayPropTypes,
};

TextFieldWrapper.defaultProps = {
  active: false,
  invalid: false,
  valid: false,
  disabled: false,
  readOnly: false,
  placeholder: null,
  className: '',
  fluid: true,
  alignValue: 'left',
  style: {},
  iconPosition: 'after',
  readOnlyClearStyle: false,
  elementHeight: null,
};

export default TextFieldWrapper;
