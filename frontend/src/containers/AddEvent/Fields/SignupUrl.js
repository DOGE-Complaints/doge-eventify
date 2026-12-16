import PropTypes from 'prop-types';
import React from 'react';
import { Field } from 'redux-form';
import _ from 'lodash';

import InputText from 'components/InputText';
import { url as urlValidator } from 'utils/validator';

const propTypes = {
  name: PropTypes.string,
  disabled: PropTypes.bool,
  placeholder: PropTypes.string,
};

const defaultProps = {
  name: 'urls',
  disabled: false,
  placeholder: '',
};

export class urlTextarea extends React.PureComponent {
  renderInput = fieldProps => {
    const { input, disabled, placeholder } = fieldProps;
    const value = input.value;
    const inputValueInvalid = !_.isEmpty(value) && Boolean(urlValidator(value));

    return (
      <InputText
        name="signupUrl"
        value={value}
        onChange={e => {
          input.onChange(e.target.value);
        }}
        placeholder={placeholder}
        invalid={inputValueInvalid}
        disabled={disabled}
      />
    );
  };

  render() {
    const { name, disabled, placeholder } = this.props;

    return (
      <Field
        placeholder={placeholder}
        name={name}
        type="text"
        component={this.renderInput}
        disabled={disabled}
      />
    );
  }
}

urlTextarea.propTypes = propTypes;

urlTextarea.defaultProps = defaultProps;

export default urlTextarea;
