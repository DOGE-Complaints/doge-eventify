/**
 * TicketSettings
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { createSelector, createStructuredSelector } from 'reselect';
import { getFormValues } from 'redux-form';
import _ from 'lodash';

import { Grid } from 'components/Grid';
import { makeSelectUserOrganisers } from 'services/api/selectors';
import { actions as modalActions } from 'containers/ModalProvider';
import { ticketConfigActions } from 'services/api/actions';

import {
  makeSelectTicketConfigs,
  makeSelectPaginatedTicketConfigs,
  makeSelectCurrentPage,
  makeSelectTotalPages,
  makeSelectTotalTicketConfigs,
  makeSelectCurrentCount,
} from './selectors';
import {
  loadTicketConfigs as loadTicketConfigsAction,
  loadTicketConfigsByPage as loadTicketConfigsByPageAction,
} from './actions';
import { ChangeCapacityModal, EditFormsModal } from './modal';
import TicketSettingsFilterBar from './components/Filter';
import TicketSettingsTable from './components/Table';

const propTypes = {
  loadTicketConfigs: PropTypes.func.isRequired,
  loadTicketConfigsByPage: PropTypes.func.isRequired,
  updateTicketConfig: PropTypes.func.isRequired,
  showChangeCapacityModal: PropTypes.func.isRequired,
  deleteTicketConfig: PropTypes.func.isRequired,

  limit: PropTypes.number,
  initialSorting: PropTypes.object,
  userOrganisers: PropTypes.arrayOf(PropTypes.object),
  userOrganisersLocations: PropTypes.arrayOf(PropTypes.object),
  paginatedTicketConfigs: PropTypes.object,
  currentPage: PropTypes.number,
  currentCount: PropTypes.number,
  totalPages: PropTypes.number,
  totalTicketConfigs: PropTypes.number,
};

const defaultProps = {
  limit: 8,
  initialSorting: {
    sortOrderId: '-organiserId',
    columnIndex: 4,
    order: 'desc',
  },
  userOrganisers: [],
  userOrganisersLocations: [],
  paginatedTicketConfigs: {},
  currentPage: 1,
  currentCount: 0,
  totalPages: 1,
  totalTicketConfigs: 0,
};

class TicketSettings extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      checkboxesState: {
        header: 0,
        rows: [],
      },
      showToolbarButtons: false,
    };
  }

  componentDidMount() {
    this.requestTicketConfigs();
  }

  requestTicketConfigs = ({ page = 1, order } = {}) => {
    const { loadTicketConfigs, limit } = this.props;

    const reqParams = { page, limit, order };
    loadTicketConfigs(reqParams).then(this.handleRequestSuccess);
  };

  handleRequestSuccess = () => {
    this.setState({
      checkboxesState: {
        header: 0,
        rows: [],
      },
      showToolbarButtons: false,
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
    const { paginatedTicketConfigs, currentPage } = this.props;

    const headerCheckboxNewState =
      this.state.checkboxesState.header === 0 ? 1 : 0;

    const rowsCheckboxesNewState = headerCheckboxNewState
      ? paginatedTicketConfigs[currentPage].map(row => row.id)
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

  handleUpdateCapacity = capacity => {
    const { updateTicketConfig, currentPage } = this.props;
    const selectedTicketConfigs = this.state.checkboxesState.rows;

    const promises = selectedTicketConfigs.map(id =>
      updateTicketConfig(id, { capacity: _.toNumber(capacity) }),
    );

    if (promises.length) {
      Promise.all(promises).then(() => {
        this.requestTicketConfigs({ page: currentPage });
      });
    }
  };

  handleChangeCapacityButtonClick = () => {
    const { showChangeCapacityModal } = this.props;

    showChangeCapacityModal(this.handleUpdateCapacity);
  };

  handleDeleteButtonClick = () => {
    const { deleteTicketConfig, currentPage } = this.props;
    const selectedTicketConfigs = this.state.checkboxesState.rows;

    const promises = selectedTicketConfigs.map(id => deleteTicketConfig(id));

    if (promises.length) {
      Promise.all(promises).then(() => {
        this.requestTicketConfigs({ page: currentPage });
      });
    }
  };

  handlePauseButtonClick = () => {
    const { updateTicketConfig, currentPage } = this.props;
    const selectedTicketConfigs = this.state.checkboxesState.rows;

    const promises = selectedTicketConfigs.map(id =>
      updateTicketConfig(id, { enabled: false }),
    );

    if (promises.length) {
      Promise.all(promises).then(() => {
        this.requestTicketConfigs({ page: currentPage });
      });
    }
  };

  handleButtonClick = e => {
    const buttonType = e.currentTarget.value;

    switch (buttonType) {
      case 'changeCapacity':
        this.handleChangeCapacityButtonClick();
        break;
      case 'delete':
        this.handleDeleteButtonClick();
        break;
      case 'pause':
        this.handlePauseButtonClick();
        break;
      default:
        break;
    }
  };

  render() {
    const {
      userOrganisers,
      userOrganisersLocations,
      paginatedTicketConfigs,
      loadTicketConfigsByPage,
      currentPage,
      currentCount,
      totalPages,
      totalTicketConfigs,
      limit,
      updateTicketConfig,
    } = this.props;
    const { checkboxesState, showToolbarButtons } = this.state;
    const pagingData = {
      page: currentPage,
      totalItems: totalTicketConfigs,
      totalPages,
      count: currentCount,
      limit,
    };

    return (
      <Grid maxWidth={1278}>
        <TicketSettingsFilterBar
          onUpdate={this.requestTicketConfigs}
          loadByPage={loadTicketConfigsByPage}
          pagingData={pagingData}
          showToolbarButtons={showToolbarButtons}
          onButtonClick={this.handleButtonClick}
          organisers={userOrganisers}
          locations={userOrganisersLocations}
        />

        <TicketSettingsTable
          onUpdate={this.requestTicketConfigs}
          data={paginatedTicketConfigs[currentPage]}
          initialSorting={this.props.initialSorting}
          onCheckboxChange={this.handleCheckboxChange}
          onHeaderCheckboxChange={this.handleHeaderCheckboxChange}
          checkboxesState={checkboxesState}
          updateTicketConfig={updateTicketConfig}
        />
      </Grid>
    );
  }
}

TicketSettings.propTypes = propTypes;
TicketSettings.defaultProps = defaultProps;

const userOrganisersLocationsSelector = createSelector(
  makeSelectUserOrganisers(),
  organisers => {
    const events = _.flatMap(organisers, 'events');
    const locations = _.flatMap(events, 'locations');

    return _.uniqBy(locations, 'id');
  },
);

const mapStateToProps = createStructuredSelector({
  userOrganisers: makeSelectUserOrganisers(),
  userOrganisersLocations: userOrganisersLocationsSelector,
  TicketConfigs: makeSelectTicketConfigs(),
  paginatedTicketConfigs: makeSelectPaginatedTicketConfigs(),
  currentPage: makeSelectCurrentPage(),
  currentCount: makeSelectCurrentCount(),
  totalPages: makeSelectTotalPages(),
  totalTicketConfigs: makeSelectTotalTicketConfigs(),
  filterFromValues: getFormValues('ticketSettingsFilter'),
});

function mapDispatchToProps(dispatch) {
  return {
    loadTicketConfigs: params => dispatch(loadTicketConfigsAction(params)),
    loadTicketConfigsByPage: page =>
      dispatch(loadTicketConfigsByPageAction(page)),
    updateTicketConfig: (id, values) =>
      dispatch(ticketConfigActions.update(id, values)),
    deleteTicketConfig: id => dispatch(ticketConfigActions.delete(id)),
    showEditFormsModal: languages =>
      dispatch(
        modalActions.showModal({
          component: EditFormsModal,
          languages,
        }),
      ),
    showChangeCapacityModal: handleSave =>
      dispatch(
        modalActions.showModal({
          component: ChangeCapacityModal,
          onSave: handleSave,
        }),
      ),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(TicketSettings);
