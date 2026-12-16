import React from 'react';
import PropTypes from 'prop-types';

import DataTable from 'components/DataTable';
import { placesColumns } from './constants';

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

const columns = placesColumns;

class Places extends React.Component {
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
        withCheckboxes
        onCheckboxChange={this.props.onCheckboxChange}
        onHeaderCheckboxChange={this.props.onHeaderCheckboxChange}
        checkboxesState={this.props.checkboxesState}
      />
    );
  }
}

Places.propTypes = propTypes;
Places.defaultProps = defaultProps;

export default Places;
