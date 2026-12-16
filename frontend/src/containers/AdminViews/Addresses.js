import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import logger from 'core/logger';

import { makeSelectToken } from 'services/api/selectors';
import { AddressesTable } from './tables';
import { AddressesFilterBar } from './filters';
import { buildRequestParams } from './utils';
import { requestByEndpoint, deleteAddress } from './requests';

const propTypes = {
  token: PropTypes.string,
  limit: PropTypes.number,
  initialSorting: PropTypes.object,
};

const defaultProps = {
  token: null,
  limit: 25,
  initialSorting: {
    sortOrderId: '-createdAt',
    columnIndex: 0,
    order: 'desc',
  },
};

const tokenSelector = makeSelectToken();

class AddressesView extends React.Component {
  constructor(props) {
    super(props);

    this.sortOrderId = this.props.initialSorting.sortOrderId;
    this.pagingData = {
      page: 1,
      totalItems: 0,
      totalPages: 0,
      count: 0,
    };
    this.formValues = [];

    this.state = {
      lastResponse: [],
      checkboxesState: {
        header: 0,
        rows: [],
      },
      showToolbarButtons: false,
    };
  }

  UNSAFE_componentWillMount() {
    const startParams = {
      page: this.pagingData.page,
      order: this.sortOrderId,
      limit: this.props.limit,
    };
    this.requestAddresses(startParams);
  }

  handleUpdate = ({ formValues, page, order }) => {
    if (formValues) this.formValues = formValues;
    if (order) this.sortOrderId = order;
    const newPage = page || 1;

    this.makeRequest(newPage);
  };

  makeRequest = newPage => {
    const formValues = this.formValues;
    const reqParams = buildRequestParams({
      formValues,
      page: newPage,
      order: this.sortOrderId,
      limit: this.props.limit,
    });

    this.requestAddresses(reqParams);
  };

  handleRequestSuccess = resp => {
    this.pagingData.page = +resp.headers['x-current-page'];
    this.pagingData.count = +resp.headers['x-count'];
    this.pagingData.totalItems = +resp.headers['x-total'];
    this.pagingData.totalPages = +resp.headers['x-total-pages'];

    const noSelectedRows = !this.state.checkboxesState.rows.some(rowId => {
      if (_.some(resp.data, { id: rowId })) return true;
      return false;
    });
    const headerCheckboxNewState = noSelectedRows
      ? 0
      : this.state.checkboxesState.header;
    const rowsCheckboxesNewState = noSelectedRows
      ? []
      : this.state.checkboxesState.rows;
    const showToolbarButtons = noSelectedRows ? false : true;
    const checkboxesState = {
      header: headerCheckboxNewState,
      rows: rowsCheckboxesNewState,
    };

    this.setState({
      lastResponse: resp.data,
      checkboxesState,
      showToolbarButtons,
    });
  };

  requestAddresses = params => {
    requestByEndpoint('addressViews', params, this.props.token)
      .then(this.handleRequestSuccess)
      .catch(err => {
        logger.error(err);
      });
  };

  handleCheckboxChange = id => {
    const alreadyChecked = _.includes(this.state.checkboxesState.rows, id);
    const checkedRows = alreadyChecked
      ? _.without(this.state.checkboxesState.rows, id)
      : _.concat(this.state.checkboxesState.rows, id);

    const headerState = !_.isEmpty(checkedRows) ? 2 : 0;

    const checkboxesState = {
      header: headerState,
      rows: checkedRows,
    };

    const showToolbarButtons = !_.isEmpty(checkedRows);

    this.setState({
      checkboxesState,
      showToolbarButtons,
    });
  };

  handleHeaderCheckboxChange = () => {
    const headerCheckboxNewState =
      this.state.checkboxesState.header === 0 ? 1 : 0;

    const rowsCheckboxesNewState = headerCheckboxNewState
      ? this.state.lastResponse.map(row => row.id)
      : [];

    const checkboxesState = {
      header: headerCheckboxNewState,
      rows: rowsCheckboxesNewState,
    };

    const showToolbarButtons = !_.isEmpty(rowsCheckboxesNewState);

    this.setState({
      checkboxesState,
      showToolbarButtons,
    });
  };

  handleDeleteAddress = addresses => {
    addresses.forEach(address => {
      deleteAddress(address, this.props.token).catch(err => {
        logger.error(err);
      });
    });
    _.defer(() => {
      this.makeRequest(this.pagingData.page);
    });
  };

  handleButtonClick = buttonType => {
    const selectedAddresses = this.state.checkboxesState.rows;
    switch (buttonType) {
      case 'delete':
        this.handleDeleteAddress(selectedAddresses);
        break;
      default:
        break;
    }
  };

  render() {
    const fullPagingData = { ...this.pagingData, limit: this.props.limit };

    return (
      <div>
        <AddressesFilterBar
          onUpdate={this.handleUpdate}
          pagingData={fullPagingData}
          showToolbarButtons={this.state.showToolbarButtons}
          onButtonClick={this.handleButtonClick}
        />
        <AddressesTable
          onUpdate={this.handleUpdate}
          data={this.state.lastResponse}
          initialSorting={this.props.initialSorting}
          onCheckboxChange={this.handleCheckboxChange}
          onHeaderCheckboxChange={this.handleHeaderCheckboxChange}
          checkboxesState={this.state.checkboxesState}
        />
      </div>
    );
  }
}

AddressesView.propTypes = propTypes;
AddressesView.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    token: tokenSelector(state),
  };
}

export default connect(mapStateToProps)(AddressesView);
