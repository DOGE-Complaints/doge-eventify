import React from 'react';
import PropTypes from 'prop-types';
import { SortableContainer, arrayMove } from 'react-sortable-hoc';
import { withProps } from 'recompose';
import Transition from 'react-motion-ui-pack';
import _ from 'lodash';

import { fieldShape } from '../constants';
import ListItem from './FieldsListItem';

const SortableList = withProps({
  axis: 'y',
  lockAxis: 'y',
  lockToContainerEdges: true,
  useDragHandle: true,
  lockOffset: ['4px', '4px'],
  helperClass: 'active',
})(SortableContainer('div'));

class FormBuilderFieldsList extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      itemsById: _.keyBy(props.items, 'id'),
    };
  }

  handleSortEnd = ({ oldIndex, newIndex }) => {
    const { order, onOrderChange } = this.props;
    onOrderChange(arrayMove(order, oldIndex, newIndex), { oldIndex, newIndex });
  };

  render() {
    const { order, items, active, onItemClick, onItemRemove } = this.props;
    const itemsById = _.keyBy(items, 'id');

    return (
      <Transition
        component={SortableList}
        onSortStart={this.handleSortStart}
        onSortEnd={this.handleSortEnd}
        runOnMount={false}
        enter={{
          opacity: 1,
          height: 50,
          marginBottom: 16,
        }}
        leave={{
          opacity: 0,
          height: 0,
          marginBottom: -2,
        }}
      >
        {order.map((id, index) => {
          const item = _.get(itemsById, id);
          const isActive = id === active;
          const itemProps = {
            ...item,
            index,
            isActive,
            onClick: onItemClick,
            onRemove: onItemRemove,
            disabled: id === 'new',
          };

          return <ListItem key={id} {...itemProps} />;
        })}
      </Transition>
    );
  }
}

FormBuilderFieldsList.propTypes = {
  onItemClick: PropTypes.func.isRequired,
  onItemRemove: PropTypes.func.isRequired,
  onOrderChange: PropTypes.func.isRequired,

  items: PropTypes.arrayOf(fieldShape),
  order: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  ),
  active: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

FormBuilderFieldsList.defaultProps = {
  items: [],
  order: [],
  active: null,
};

export default FormBuilderFieldsList;
