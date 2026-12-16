import PropTypes from 'prop-types';
import React from 'react';
import { SortableContainer } from 'react-sortable-hoc';

import { appLocales } from '../../i18n';
import SelectedListItem from './SelectedListItem';
import './styles.scss';

const propTypes = {
  items: PropTypes.array.isRequired,
  interfaceLocale: PropTypes.string,
  onChangeInterfaceLocale: PropTypes.func.isRequired,
  onRemoveItem: PropTypes.func.isRequired,
};

const defaultProps = {
  interfaceLocale: '',
};

class SelectedList extends React.PureComponent {
  render() {
    const {
      items,
      onRemoveItem,
      interfaceLocale,
      onChangeInterfaceLocale,
    } = this.props;

    return (
      <div styleName="selected-langs">
        {items.map((value, index) => {
          const isInterfaceLocale = value === interfaceLocale;
          const canInterfaceLocale = appLocales.includes(value);
          return (
            <SelectedListItem
              key={`item-${value}`}
              index={index}
              number={index + 1}
              value={value}
              isInterfaceLocale={isInterfaceLocale}
              canInterfaceLocale={canInterfaceLocale}
              onChangeInterfaceLocale={onChangeInterfaceLocale}
              onRemove={onRemoveItem}
            />
          );
        })}
      </div>
    );
  }
}

SelectedList.propTypes = propTypes;
SelectedList.defaultProps = defaultProps;

export default SortableContainer(SelectedList);
