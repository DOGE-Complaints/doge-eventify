/**
 * InputText
 */

import PropTypes from 'prop-types';
import React from 'react';
import { injectIntl, intlShape } from 'react-intl';
import { isFunction, isObject } from 'lodash';
import MaskedInput from 'react-text-mask';
import cx from 'classnames';

import { messageShape } from 'core/evt-prop-types';
import TextFieldWrapper, {
  TextFieldDisplayPropTypes,
} from 'components/TextFieldWrapper';
import Icon from 'components/Icon';
import styles from './styles.scss';

class InputText extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      active: false,
    };
  }

  getPlaceholderText() {
    const { placeholder, placeholderIntl, intl } = this.props;

    return isObject(placeholderIntl)
      ? intl.formatMessage(placeholderIntl)
      : placeholder;
  }

  getPlaceholder() {
    return this.props.value ? '' : this.getPlaceholderText();
  }

  handleFocus = e => {
    const { onFocus } = this.props;

    this.setState({ active: true });

    if (isFunction(onFocus)) {
      onFocus(e);
    }
  };

  handleBlur = e => {
    const { onBlur } = this.props;

    this.setState({ active: false });

    if (isFunction(onBlur)) {
      onBlur(e);
    }
  };

  renderClearIcon = () => {
    const { value, onChange } = this.props;
    const onClick = () => onChange('');
    const containerClassName = cx(styles['clear-button'], {
      [styles['clear-button--show']]: value && value.length,
    });
    return (
      <Icon
        name="cross"
        color="gray-light"
        fontSize="16px"
        containerClassName={containerClassName}
        onClick={onClick}
        button
      />
    );
  };

  render() {
    const {
      name,
      type,
      value,
      id,
      onChange,
      onKeyPress,
      inputRef,
      invalid,
      valid,
      disabled,
      readOnly,
      fluid,
      size,
      alignValue,
      clearable,
      className,
      style,
      mask,
      maskProps,
      tooltip,
      readOnlyClearStyle,
      autoComplete,
    } = this.props;

    const icon = clearable ? this.renderClearIcon : this.props.icon;
    const iconPosition = clearable ? 'after' : this.props.iconPosition;

    const elementProps = {
      name,
      type,
      value,
      id,
      placeholder: null,
      disabled,
      readOnly,
      onChange,
      onBlur: this.handleBlur,
      onFocus: this.handleFocus,
      onKeyPress,
      ref: inputRef,
      autoComplete,
    };

    const Component = mask ? MaskedInput : 'input';
    const componentProps = mask
      ? { ...elementProps, mask, ...maskProps }
      : elementProps;

    const textFieldWrapperProps = {
      active: this.state.active,
      invalid,
      valid,
      disabled,
      readOnly,
      placeholder: this.getPlaceholder(),
      className,
      style,
      fluid,
      size,
      alignValue,
      icon,
      iconPosition,
      tooltip,
      readOnlyClearStyle,
    };

    return (
      <TextFieldWrapper {...textFieldWrapperProps}>
        <Component {...componentProps} styleName="input" />
      </TextFieldWrapper>
    );
  }
}

InputText.propTypes = {
  intl: intlShape.isRequired,
  name: PropTypes.string.isRequired,
  type: PropTypes.oneOf(['text', 'email', 'number', 'password', 'search']),
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  id: PropTypes.string,
  placeholder: PropTypes.string,
  placeholderIntl: messageShape,

  invalid: PropTypes.bool,
  valid: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,

  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func,
  onKeyPress: PropTypes.func,
  inputRef: PropTypes.func,

  mask: PropTypes.oneOfType([
    PropTypes.array,
    PropTypes.func,
    PropTypes.shape({
      mask: PropTypes.oneOfType([PropTypes.array, PropTypes.func]),
      pipe: PropTypes.func,
    }),
  ]),
  maskProps: PropTypes.shape({
    guide: PropTypes.bool,
    pipe: PropTypes.func,
    placeholderChar: PropTypes.string,
    onAccept: PropTypes.func,
    onReject: PropTypes.func,
    keepCharPositions: PropTypes.bool,
  }),

  clearable: PropTypes.bool,

  className: PropTypes.string,
  style: PropTypes.object,
  readOnlyClearStyle: PropTypes.bool,
  ...TextFieldDisplayPropTypes,
};

InputText.defaultProps = {
  type: 'text',
  invalid: false,
  valid: false,
  disabled: false,
  readOnly: false,
  clearable: false,
  readOnlyClearStyle: false,
  maskProps: {
    guide: false,
    placeholderChar: '\u2000',
    keepCharPositions: false,
  },
  placeholderIntl: null,
};

export default injectIntl(InputText);
