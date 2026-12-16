import React from 'react';
import PropTypes from 'prop-types';

import DataTable from 'components/DataTable';
import { organisersColumns } from './constants';

const propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  onUpdate: PropTypes.func,
  initialSorting: PropTypes.object,
};

const defaultProps = {
  onUpdate: null,
  initialSorting: {
    sortOrderId: '-createdAt',
    columnIndex: 6,
    order: 'desc',
  },
};

const columns = organisersColumns;

class Organisers extends React.Component {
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

Organisers.propTypes = propTypes;
Organisers.defaultProps = defaultProps;

export default Organisers;
