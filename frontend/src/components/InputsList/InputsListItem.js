/**
 * InputsListItem
 */

import PropTypes from 'prop-types';

import React from 'react';
import shortId from 'shortid';
import _ from 'lodash';
import cx from 'classnames';

import Icon from 'components/Icon';
import InputText from 'components/InputText';
import './styles.scss';

const propTypes = {
  item: PropTypes.object.isRequired,
  valueKey: PropTypes.string.isRequired,
  onCreate: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,

  disabled: PropTypes.bool,
  autoFocus: PropTypes.bool,
  validate: PropTypes.func,
};

const defaultProps = {
  disabled: false,
  autoFocus: false,
  validate: _.noop,
};

class InputsListItem extends React.PureComponent {
  constructor(props) {
    super(props);

    this.componentId = shortId.generate();

    const value = this.getItemValue();
    this.state = {
      valueBuffer: value,
      touched: false,
      valid: !this.props.validate(value),
    };
  }

  getItemValue = () => {
    const { item, valueKey } = this.props;
    return _.get(item, valueKey);
  };

  handleInputChange = e => {
    const value = e.target.value;
    const valid = !this.props.validate(value);
    this.setState({
      valueBuffer: value,
      touched: true,
      valid,
    });
  };

  handleInputBlur = () => {
    const { item, valueKey } = this.props;
    const { valueBuffer } = this.state;
    const invalid = Boolean(this.props.validate(valueBuffer));
    if (invalid) return;

    const newItem = {
      ...item,
      [valueKey]: valueBuffer,
    };
    if (item.isBufferItem) {
      this.props.onCreate(newItem);
    } else {
      this.props.onUpdate(newItem);
    }
  };

  handleDeleteItem = () => {
    this.props.onDelete(this.props.item);
  };

  refInput = input => {
    this.inputElement = input;
    if (this.props.autoFocus && input && input.focus) input.focus();
  };

  render() {
    const { disabled } = this.props;
    const { touched, valueBuffer, valid } = this.state;

    const inputName = `${this.componentId}_input`;
    const deleteButtonStyleName = cx('item__controls__delete', {
      'item__controls__delete--disabled': disabled,
    });

    return (
      <div styleName="item">
        <div styleName="item__input">
          <InputText
            name={inputName}
            value={valueBuffer}
            onBlur={this.handleInputBlur}
            onChange={this.handleInputChange}
            inputRef={this.refInput}
            invalid={touched && !valid}
            disabled={disabled}
          />
        </div>

        <div styleName="item__controls">
          <button
            type="button"
            styleName={deleteButtonStyleName}
            onClick={this.handleDeleteItem}
            disabled={disabled}
          >
            <Icon
              source="fa"
              name="trash-alt"
              color="inherit"
              fontSize="20px"
            />
          </button>
        </div>
      </div>
    );
  }
}

InputsListItem.propTypes = propTypes;
InputsListItem.defaultProps = defaultProps;

export default InputsListItem;
