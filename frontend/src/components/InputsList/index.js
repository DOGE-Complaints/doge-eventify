/**
 * InputsList
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import shortId from 'shortid';
import _ from 'lodash';
import cx from 'classnames';

import InputsListItem from './InputsListItem';
import './styles.scss';

const propTypes = {
  onCreateItem: PropTypes.func.isRequired,
  onUpdateItem: PropTypes.func.isRequired,
  onDeleteItem: PropTypes.func.isRequired,
  addButtonIntl: PropTypes.object.isRequired,

  disabled: PropTypes.bool,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
    }),
  ),
  valueKey: PropTypes.string,
  validateItem: PropTypes.func,
};

const defaultProps = {
  disabled: false,
  items: [],
  valueKey: 'value',
  validateItem: _.noop,
};

class InputsList extends React.PureComponent {
  constructor(props) {
    super(props);

    this.listId = shortId.generate();

    this.state = {
      buffer: [],
    };
  }

  handleCreateItem = item => {
    const { valueKey, onCreateItem, disabled } = this.props;
    if (disabled) return;

    onCreateItem({
      [valueKey]: item[valueKey],
    }).then(() => {
      this.setState({
        buffer: this.state.buffer.filter(({ key }) => key !== item.key),
      });
    });
  };

  handleDeleteItem = item => {
    const { disabled } = this.props;
    if (disabled) return;

    if (item.isBufferItem) {
      this.setState({
        buffer: this.state.buffer.filter(({ key }) => key !== item.key),
      });
    } else {
      this.props.onDeleteItem(item.id);
    }
  };

  handleUpdateItem = newItem => {
    const { disabled } = this.props;
    if (disabled) return;

    this.props.onUpdateItem(newItem);
  };

  handleClickAddButton = () => {
    const { valueKey, disabled } = this.props;
    if (disabled) return;

    this.setState({
      buffer: this.state.buffer.concat({
        key: shortId.generate(),
        [valueKey]: '',
        isBufferItem: true,
      }),
    });
  };

  refNewItemInput = input => {
    this.newItemInput = input;
  };

  render() {
    const {
      items,
      valueKey,
      addButtonIntl,
      validateItem,
      disabled,
    } = this.props;
    const { buffer } = this.state;
    const mergedItems = [...items, ...buffer];
    const mergedItemsCount = mergedItems.length;
    const addButtonStyleName = cx('add-button', {
      'add-button--disabled': disabled,
    });
    return (
      <div styleName="container">
        <div styleName="list">
          <ul>
            {mergedItems.map((item, itemIndex) => {
              const key = item.key || item.id;
              const autoFocus =
                item.isBufferItem && mergedItemsCount === itemIndex + 1;
              return (
                <li key={key}>
                  <InputsListItem
                    item={item}
                    valueKey={valueKey}
                    onCreate={this.handleCreateItem}
                    onUpdate={this.handleUpdateItem}
                    onDelete={this.handleDeleteItem}
                    validate={validateItem}
                    disabled={disabled}
                    autoFocus={autoFocus}
                  />
                </li>
              );
            })}
          </ul>
        </div>

        <button
          type="button"
          styleName={addButtonStyleName}
          onClick={this.handleClickAddButton}
          disabled={disabled}
        >
          <span styleName="add-button__plus" />
          <FormattedMessage {...addButtonIntl} />
        </button>
      </div>
    );
  }
}

InputsList.propTypes = propTypes;
InputsList.defaultProps = defaultProps;

export default InputsList;
