/**
 * EditableList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import _ from 'lodash';
import { spring, presets } from 'react-motion';
import Transition from 'react-motion-ui-pack';

import InputText from 'components/InputText';
import Button from 'components/Button';
import { actionsMessages } from 'commonMessages';
import EditableListItem from './EditableListItem';
import itemShape from './itemShape';
import './styles.scss';

const propTypes = {
  onCreateItem: PropTypes.func.isRequired,
  onUpdateItem: PropTypes.func.isRequired,
  onDeleteItem: PropTypes.func.isRequired,
  onItemCheckboxChange: PropTypes.func.isRequired,

  disabled: PropTypes.bool,
  items: PropTypes.arrayOf(itemShape),
  checkedIds: PropTypes.arrayOf(PropTypes.number),
  validateItem: PropTypes.func,
  newItemInputPlaceholder: PropTypes.string,
};

const defaultProps = {
  disabled: false,
  items: [],
  checkedIds: [],
  validateItem: _.noop,
  newItemInputPlaceholder: '',
};

const springConf = { ...presets.gentle, precision: 0.1 };

const transitionProps = {
  component: 'ul',
  runOnMount: false,
  enter: {
    opacity: 1,
    height: spring(42, springConf),
    translateY: spring(0, springConf),
  },
  leave: {
    opacity: 0,
    height: 0,
    translateY: -10,
  },
};

class EditableList extends React.PureComponent {
  constructor(props) {
    super(props);

    this.listId = shortId.generate();

    this.state = {
      newItemInputValue: '',
      newItemInputTouched: false,
    };
  }

  handleSubmitNewItemForm = () => {
    const { validateItem, onCreateItem } = this.props;
    const { newItemInputValue } = this.state;
    const isValid = !validateItem(newItemInputValue);
    if (isValid) {
      onCreateItem({
        value: newItemInputValue,
      });
      this.setState({
        newItemInputValue: '',
        newItemInputTouched: false,
      });
      this.newItemInput.focus();
    }
  };

  handleNewItemInputChange = e => {
    this.setState({
      newItemInputValue: e.target.value,
      newItemInputTouched: true,
    });
  };

  handleDeleteItem = itemId => {
    this.props.onDeleteItem(itemId);
  };

  handleUpdateItem = newItem => {
    this.props.onUpdateItem(newItem);
  };

  handleItemCheckboxChange = ({ id: itemId, checked }) => {
    const { checkedIds } = this.props;

    const newCheckedIds = checked
      ? checkedIds.concat(itemId)
      : checkedIds.filter(id => id !== itemId);

    this.props.onItemCheckboxChange(_.uniq(newCheckedIds));
  };

  handleNewItemInputKeyPress = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      this.handleSubmitNewItemForm();
    }
  };

  refNewItemInput = input => {
    this.newItemInput = input;
  };

  render() {
    const {
      items,
      checkedIds,
      validateItem,
      newItemInputPlaceholder,
      disabled,
    } = this.props;
    const { newItemInputValue, newItemInputTouched } = this.state;
    const newItemInputValueValid = Boolean(validateItem(newItemInputValue));
    const newItemInputValueInvalid = _.every([
      newItemInputTouched,
      newItemInputValueValid,
    ]);
    return (
      <div styleName="container">
        <div styleName="list">
          <Transition {...transitionProps}>
            {items.map(item => {
              const checked = checkedIds.includes(item.id);
              return (
                <li key={item.id}>
                  <EditableListItem
                    item={item}
                    checked={checked}
                    validate={validateItem}
                    onUpdate={this.handleUpdateItem}
                    onDelete={this.handleDeleteItem}
                    onCheckboxChange={this.handleItemCheckboxChange}
                    disabled={disabled}
                  />
                </li>
              );
            })}
          </Transition>
        </div>
        <div styleName="create-form">
          <div styleName="create-form__input">
            <InputText
              name={`${this.listId}_new_item_input`}
              value={this.state.newItemInputValue}
              onChange={this.handleNewItemInputChange}
              placeholder={newItemInputPlaceholder}
              inputRef={this.refNewItemInput}
              onKeyPress={this.handleNewItemInputKeyPress}
              invalid={newItemInputValueInvalid}
              disabled={disabled}
            />
          </div>
          <div styleName="create-form__btn">
            <Button
              type="success"
              onClick={this.handleSubmitNewItemForm}
              disabled={newItemInputValueValid || disabled}
              size="medium"
            >
              <FormattedMessage {...actionsMessages.addText} />
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

EditableList.propTypes = propTypes;
EditableList.defaultProps = defaultProps;

export default EditableList;
