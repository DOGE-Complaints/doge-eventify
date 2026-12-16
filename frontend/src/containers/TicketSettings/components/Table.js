import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import DataTable from 'components/DataTable';

import { columns } from './constants';

const propTypes = {
  onCheckboxChange: PropTypes.func.isRequired,
  onHeaderCheckboxChange: PropTypes.func.isRequired,
  checkboxesState: PropTypes.object.isRequired,

  data: PropTypes.arrayOf(PropTypes.object),
  onUpdate: PropTypes.func,
  updateTicketConfig: PropTypes.func,
  initialSorting: PropTypes.object,
};

const defaultProps = {
  data: [],
  onUpdate: null,
  updateTicketConfig: null,
  initialSorting: {
    sortOrderId: 'eventId',
    columnIndex: 1,
    order: 'desc',
  },
};

class TicketSettingsTable extends React.PureComponent {
  handleSorting = (columnId, order) => {
    const orderId = order === 'asc' ? columnId : `-${columnId}`;

    this.props.onUpdate({ order: orderId });
  };

  injectMethodsToColumns = () => {
    const { onUpdate, updateTicketConfig } = this.props;

    return _.map(columns, column => ({
      ...column,
      extraData: { onUpdate, updateTicketConfig },
    }));
  };

  render() {
    const {
      data,
      initialSorting,
      onCheckboxChange,
      onHeaderCheckboxChange,
      checkboxesState,
    } = this.props;

    return (
      <DataTable
        columns={this.injectMethodsToColumns()}
        data={data}
        initialSortColumnIndex={initialSorting.columnIndex}
        initialSortOrder={initialSorting.order}
        asyncSortFunc={this.handleSorting}
        withCheckboxes
        onCheckboxChange={onCheckboxChange}
        onHeaderCheckboxChange={onHeaderCheckboxChange}
        checkboxesState={checkboxesState}
      />
    );
  }
}

TicketSettingsTable.propTypes = propTypes;
TicketSettingsTable.defaultProps = defaultProps;

export default TicketSettingsTable;
