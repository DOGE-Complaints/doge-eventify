/**
 * InputCode
 */

import PropTypes from 'prop-types';

import React from 'react';
import classNames from 'classnames';
import shortId from 'shortid';
import _ from 'lodash';

import './styles.scss';

export class InputCode extends React.Component {
  constructor(props) {
    super(props);

    this.inputs = [];

    this.state = {
      value: props.value,
      digits: props.digits,
      type: props.type,
      input: [],
    };

    for (let i = 0; i < Number(this.state.digits); i += 1) {
      const value = this.state.value[i] || '';
      this.state.input.push(value);
    }

    this.inputsIds = _.times(props.digits, shortId.generate);

    this.handleChange = this.handleChange.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleFocus = this.handleFocus.bind(this);
    this.onPaste = this.onPaste.bind(this);
  }

  shouldComponentUpdate(nextProps) {
    return _.some(
      [
        'type',
        'digits',
        'onChange',
        'onFocus',
        'onBlur',
        'onComplete',
        'name',
        'valid',
        'invalid',
      ],
      propName => this.props[propName] !== nextProps[propName],
    );
  }

  onKeyDown(e) {
    const target = Number(e.target.id);
    const prevTarget = this.inputs[target - 1];
    let input;
    let value;

    switch (e.keyCode) {
      case 8:
        e.preventDefault();
        this.inputs[target].value = '';
        input = this.state.input.slice();
        input[target] = '';
        value = input.join('');

        this.setState({ value, input });
        if (this.inputs[target].value === '') {
          if (prevTarget) {
            prevTarget.focus();
            prevTarget.select();
          }
        }
        break;
      default:
        break;
    }
    if ('onChange' in this.props) {
      this.props.onChange(value);
    }
    this.handleTouch(value);
  }

  onPaste(e) {
    e.preventDefault();
    const { digits } = this.props;
    const lastInputIndex = digits - 1;
    const targetIndex = Number(e.target.id);
    const data = e.clipboardData
      .getData('Text')
      .replace(/\s/g, '')
      .slice(0, digits);
    const newStateInput = this.state.input.slice();

    data.split('').forEach((char, index) => {
      const inputIndex = targetIndex + index;
      if (inputIndex <= lastInputIndex) {
        const input = this.inputs[inputIndex];
        input.value = char;
        newStateInput[inputIndex] = input.value;
      }
    });

    this.setState({ value: data, input: newStateInput });

    _.defer(() => {
      if (data.length === digits) {
        if ('onComplete' in this.props) {
          this.props.onComplete(data);
        }
      } else if ('onChange' in this.props) {
        this.inputs[data.length - 1].focus();
        this.props.onChange(data);
      }
    });
  }

  handleTouch(value) {
    if (
      typeof this.props.touch === 'function' &&
      typeof this.props.untouch === 'function'
    ) {
      if (value === '') {
        this.props.touch(this.props.name);
      } else {
        this.props.untouch(this.props.name);
      }
    }
  }

  handleChange(e) {
    const target = Number(e.target.id);
    let value = String(e.target.value);

    if (value !== '') {
      if (this.state.type === 'number') {
        if (!value.match(/(\d)/g)) {
          return;
        }
        if (value.length > 1) {
          this.inputs[target].value = value.slice(-1);
        }
      }

      const input = this.state.input.slice();
      input[target] = this.inputs[target].value;
      value = input.join('');

      this.setState({ value, input });

      const newTarget = this.inputs[target + 1];
      if (newTarget) {
        newTarget.focus();
        newTarget.select();
      }
    }
    if ('onChange' in this.props) {
      this.props.onChange(value);
    }
    this.handleTouch(value);
  }

  handleBlur() {
    if (this.props.onBlur) {
      this.props.onBlur(this.state.value);
    }
  }

  handleFocus() {
    if (this.props.onFocus) {
      this.props.onFocus(this.state.value);
    }
  }

  render() {
    return (
      <div styleName="container" className={this.props.className}>
        {this.state.input.map((value, i) => (
          <input
            name={this.inputsIds[i]}
            ref={input => {
              this.inputs.push(input);
            }}
            id={i}
            defaultValue={value}
            key={this.inputsIds[i]}
            type={this.props.type}
            min={0}
            max={9}
            maxLength={1}
            autoComplete="off"
            onFocus={this.handleFocus}
            onBlur={this.handleBlur}
            onChange={this.handleChange}
            onKeyDown={this.onKeyDown}
            styleName={classNames('input', {
              'input--invalid': this.props.invalid && !value,
            })}
            className={this.props.inputClassName}
            onPaste={this.onPaste}
            placeholder="•"
          />
        ))}
      </div>
    );
  }
}

InputCode.propTypes = {
  type: PropTypes.oneOf(['text', 'number', 'password']),
  digits: PropTypes.number,
  value: PropTypes.string,
  onChange: PropTypes.func,
  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
  onComplete: PropTypes.func,
  name: PropTypes.string,
  touch: PropTypes.func,
  untouch: PropTypes.func,
  invalid: PropTypes.bool,
  className: PropTypes.string,
  inputClassName: PropTypes.string,
};

InputCode.defaultProps = {
  type: 'number',
  digits: 4,
  invalid: false,
  value: '',
  className: null,
  inputClassName: null,
};

export default InputCode;
