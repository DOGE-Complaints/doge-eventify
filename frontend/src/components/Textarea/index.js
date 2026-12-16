/**
 * Textarea
 */

import PropTypes from 'prop-types';

import React from 'react';
import { isFunction, noop } from 'lodash';
import TextareaAutosize from 'react-textarea-autosize';
import { injectIntl, intlShape } from 'react-intl';

import TextFieldWrapper, {
  TextFieldDisplayPropTypes,
} from 'components/TextFieldWrapper';

class Textarea extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      active: false,
    };
  }

  getPlaceholderText() {
    const { intl, value, placeholderIntl, placeholder } = this.props;
    const placeholderIntlText = placeholderIntl
      ? intl.formatMessage(placeholderIntl)
      : null;
    const placeholderText = placeholderIntlText || placeholder;

    return !value ? placeholderText : '';
  }

  handleChange = e => {
    const { onChange } = this.props;

    if (isFunction(onChange)) {
      onChange(e);
    }
  };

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

  handleHeightChange = height => {
    const { onHeightChange } = this.props;
    if (onHeightChange) onHeightChange(height);

    this.setState({
      elementHeight: height,
    });
  };

  refTextarea = textarea => {
    this.textarea = textarea;
    if (this.props.inputRef) this.props.inputRef(textarea);
  };

  render() {
    const {
      name,
      value,
      id,
      invalid,
      valid,
      disabled,
      readOnly,
      rows,
      minRows,
      maxRows,
      fluid,
      size,
      icon,
      alignValue,
      className,
      style,
      tooltip,
    } = this.props;

    const elementProps = {
      name,
      value,
      id,
      placeholder: null,
      disabled,
      readOnly,
      onChange: this.handleChange,
      onBlur: this.handleBlur,
      onFocus: this.handleFocus,
      ref: this.refTextarea,
      rows,
      minRows,
      maxRows,
      onHeightChange: this.handleHeightChange,
    };

    const textFieldWrapperProps = {
      active: this.state.active,
      invalid,
      valid,
      disabled,
      readOnly,
      placeholder: this.getPlaceholderText(),
      className,
      style,
      fluid,
      size,
      alignValue,
      icon,
      elementHeight: this.state.elementHeight,
      tooltip,
    };

    return (
      <TextFieldWrapper {...textFieldWrapperProps} key={name}>
        <TextareaAutosize {...elementProps} />
      </TextFieldWrapper>
    );
  }
}

Textarea.propTypes = {
  intl: intlShape.isRequired,
  name: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,

  value: PropTypes.string,
  id: PropTypes.string,
  placeholderIntl: PropTypes.object,
  placeholder: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  invalid: PropTypes.bool,
  valid: PropTypes.bool,
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func,
  inputRef: PropTypes.func,
  onHeightChange: PropTypes.func,
  rows: PropTypes.number,
  minRows: PropTypes.number,
  maxRows: PropTypes.number,
  className: PropTypes.string,
  style: PropTypes.object,
  ...TextFieldDisplayPropTypes,
};

Textarea.defaultProps = {
  value: '',
  id: '',
  placeholder: null,
  placeholderIntl: null,
  invalid: false,
  valid: false,
  onBlur: noop,
  onFocus: noop,
  inputRef: noop,
  onHeightChange: noop,
  rows: null,
  minRows: null,
  maxRows: null,
  className: '',
  style: null,
  disabled: false,
  readOnly: false,
};

export default injectIntl(Textarea);
