import React from 'react';
import PropTypes from 'prop-types';

import DataTable from 'components/DataTable';
import { eventsColumns } from './constants';

const propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  onUpdate: PropTypes.func,
  initialSorting: PropTypes.object,
};

const defaultProps = {
  onUpdate: null,
  initialSorting: {
    sortOrderId: '-createdAt',
    columnIndex: 4,
    order: 'desc',
  },
};

const columns = eventsColumns;

class Events extends React.Component {
  handleSorting = (columnId, order) => {
    const orderId = order === 'asc' ? columnId : `-${columnId}`;

    this.props.onUpdate({ order: orderId });
  };

  render() {
    return (
      <DataTable
        columns={columns}
        data={this.props.data}
        initialSortColumnIndex={this.props.initialSorting.columnIndex}
        initialSortOrder={this.props.initialSorting.order}
        asyncSortFunc={this.handleSorting}
      />
    );
  }
}

Events.propTypes = propTypes;
Events.defaultProps = defaultProps;

export default Events;
