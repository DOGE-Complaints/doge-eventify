import PropTypes from 'prop-types';
import React from 'react';

import InputPassword from 'components/InputPassword';

class renderInputPassword extends React.Component {
  render() {
    const {
      input,
      placeholder,
      inputRef,
      id,
      autoComplete,
      inputName,
      meta: { touched, invalid, active },
    } = this.props;
    const isInvalid = touched && invalid;
    return (
      <InputPassword
        {...input}
        name={inputName}
        id={id}
        placeholder={placeholder}
        invalid={isInvalid}
        active={active}
        inputRef={inputRef}
        autoComplete={autoComplete}
      />
    );
  }
}

renderInputPassword.propTypes = {
  input: PropTypes.object,
  placeholder: PropTypes.string,
  id: PropTypes.any,
  meta: PropTypes.object,
  inputRef: PropTypes.func,
  autoComplete: PropTypes.any,
  inputName: PropTypes.string,
};

export default renderInputPassword;
