/**
 * EditableListItem
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import cx from 'classnames';
import _ from 'lodash';
import onClickOutside from 'react-onclickoutside';

import Spinner from 'core/components/Spinner';
import Icon from 'components/Icon';
import InputText from 'components/InputText';
import Checkbox from 'components/Checkbox';
import Button from 'components/Button';
import { actionsMessages } from 'commonMessages';
import itemShape from './itemShape';
import './styles.scss';

const propTypes = {
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onCheckboxChange: PropTypes.func.isRequired,
  item: itemShape.isRequired,

  disabled: PropTypes.bool,
  checked: PropTypes.bool,
  validate: PropTypes.func,
};

const defaultProps = {
  disabled: false,
  checked: false,
  validate: _.noop,
};

class EditableListItem extends React.PureComponent {
  constructor(props) {
    super(props);

    this.componentId = shortId.generate();

    this.state = {
      inEditMode: false,
      valueBuffer: this.props.item.value,
      valid: !this.props.validate(this.props.item.value),
    };
  }

  handleClickOutside = () => {
    this.setState({
      inEditMode: false,
      valueBuffer: this.props.item.value,
    });
  };

  handleInputChange = e => {
    const value = e.target.value;
    const valid = !this.props.validate(value);
    this.setState({
      valueBuffer: value,
      valid,
    });
  };

  handleItemCheckboxChange = e => {
    this.props.onCheckboxChange({
      id: this.props.item.id,
      checked: e.target.checked,
    });
  };

  handleClickEditControl = () => {
    this.setState({
      inEditMode: true,
    });
    this.inputElement.focus();
  };

  handleInputKeyPress = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      this.handleUpdateItem();
    }
  };

  handleUpdateItem = () => {
    const { valueBuffer } = this.state;
    const invalid = Boolean(this.props.validate(valueBuffer));
    if (invalid) return;

    this.props.onUpdate({
      id: this.props.item.id,
      value: this.state.valueBuffer,
    });
    this.setState({
      inEditMode: false,
    });
  };

  handleDeleteItem = () => {
    this.props.onDelete(this.props.item.id);
  };

  refInput = input => {
    this.inputElement = input;
  };

  renderEditControls() {
    const { item, disabled } = this.props;
    return item.pending ? (
      <Spinner />
    ) : (
      <div>
        <button
          type="button"
          styleName="item__controls__edit"
          onClick={this.handleClickEditControl}
          value={item.id}
          disabled={disabled}
        >
          <Icon source="fa" name="pencil-alt" color="inherit" fontSize="16px" />
        </button>
        <button
          type="button"
          styleName="item__controls__delete"
          onClick={this.handleDeleteItem}
          value={item.id}
          disabled={disabled}
        >
          <Icon source="fa" name="trash-alt" color="inherit" fontSize="16px" />
        </button>
      </div>
    );
  }

  render() {
    const { item, checked, disabled, validate } = this.props;
    const { inEditMode, valueBuffer } = this.state;

    const namePrefix = `${this.componentId}_item`;

    const itemStyleName = cx('item', {
      'item--editable': inEditMode,
    });

    const inputName = `${namePrefix}_input`;
    const inputValue = inEditMode ? valueBuffer : item.value;
    const inputValueInvalid = Boolean(validate(inputValue));

    const checkboxName = `${namePrefix}_checkbox`;
    const checkboxStyleName = cx('item__checkbox', {
      'item__checkbox--hidden': inEditMode,
    });

    return (
      <div styleName={itemStyleName}>
        <div styleName={checkboxStyleName}>
          <Checkbox
            name={checkboxName}
            checked={checked}
            onChange={this.handleItemCheckboxChange}
            value={item.id}
            disabled={disabled}
          />
        </div>

        <div styleName="item__value">
          <InputText
            name={inputName}
            value={inputValue}
            onChange={this.handleInputChange}
            onKeyPress={this.handleInputKeyPress}
            inputRef={this.refInput}
            invalid={inEditMode && inputValueInvalid}
            readOnly={!inEditMode || disabled}
            readOnlyClearStyle
          />
        </div>

        <div styleName="item__controls">
          {inEditMode ? (
            <Button
              type="success"
              onClick={this.handleUpdateItem}
              value={item.id}
              disabled={disabled}
              size="medium"
            >
              <FormattedMessage {...actionsMessages.saveText} />
            </Button>
          ) : (
            this.renderEditControls()
          )}
        </div>
      </div>
    );
  }
}

EditableListItem.propTypes = propTypes;
EditableListItem.defaultProps = defaultProps;

export default onClickOutside(EditableListItem);
