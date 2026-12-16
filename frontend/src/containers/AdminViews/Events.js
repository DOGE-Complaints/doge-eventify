import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import logger from 'core/logger';

import { makeSelectToken } from 'services/api/selectors';
import { Grid } from 'components/Grid';
import { EventsTable } from './tables';
import { EventsFilterBar } from './filters';
import { buildRequestParams } from './utils';
import { requestByEndpoint } from './requests';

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
    columnIndex: 4,
    order: 'desc',
  },
};

const tokenSelector = makeSelectToken();

class EventsView extends React.Component {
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
    };
  }

  UNSAFE_componentWillMount() {
    const startParams = {
      page: this.pagingData.page,
      order: this.sortOrderId,
      limit: this.props.limit,
    };
    this.requestEvents(startParams);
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

    this.requestEvents(reqParams);
  };

  handleRequestSuccess = resp => {
    this.pagingData.page = +resp.headers['x-current-page'];
    this.pagingData.count = +resp.headers['x-count'];
    this.pagingData.totalItems = +resp.headers['x-total'];
    this.pagingData.totalPages = +resp.headers['x-total-pages'];

    this.setState({
      lastResponse: resp.data,
    });
  };

  requestEvents = params => {
    requestByEndpoint('eventViews', params, this.props.token)
      .then(this.handleRequestSuccess)
      .catch(err => {
        logger.error(err);
      });
  };

  render() {
    const fullPagingData = { ...this.pagingData, limit: this.props.limit };
    return (
      <Grid maxWidth={1416}>
        <EventsFilterBar
          onUpdate={this.handleUpdate}
          pagingData={fullPagingData}
        />
        <EventsTable
          onUpdate={this.handleUpdate}
          data={this.state.lastResponse}
          initialSorting={this.props.initialSorting}
        />
      </Grid>
    );
  }
}

EventsView.propTypes = propTypes;
EventsView.defaultProps = defaultProps;

function mapStateToProps(state) {
  return {
    token: tokenSelector(state),
  };
}

export default connect(mapStateToProps)(EventsView);
