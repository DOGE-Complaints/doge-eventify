/**
 * MobileFilterEventsCountChecker
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getFormValues } from 'redux-form';
import { createStructuredSelector } from 'reselect';
import axios from 'axios';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import dataStates from 'constants/dataStates';
import { buildRequestParams } from 'containers/EventsView/helper';
import '../styles.scss';

const client = axios.create({
  baseURL: `${EvtConfig.stage.apiRootUrl}`,
  responseType: 'json',
  headers: {
    'Content-Type': 'application/json',
  },
});
const CancelToken = axios.CancelToken;

class MobileFilterEventsCountChecker extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      count: null,
      dataState: dataStates.notAsked,
    };

    this.lastRequestSource = null;
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    this.setState({
      dataState: dataStates.loading,
      count: null,
    });

    if (this.lastRequestSource) {
      this.lastRequestSource.cancel();
    }

    this.lastRequestSource = CancelToken.source();

    const fixedFilterValues = this.getFixedFilterValues(nextProps);
    const params = buildRequestParams({
      formValues: { ...nextProps.filterFormValues, ...fixedFilterValues },
      page: 1,
    });
    const finalFilterParams = _.get(params, 'filter', '');

    client
      .get('/locatedEventViews', {
        params: {
          ...params,
          filter: finalFilterParams,
          count: 1,
        },
        cancelToken: this.lastRequestSource.token,
      })
      .then(({ data: { count } }) => {
        this.setState({
          dataState: dataStates.loaded,
          count,
        });
      })
      .catch(err => {
        if (!axios.isCancel(err)) {
          this.setState({
            dataState: dataStates.error,
            count: null,
          });
        }
      });
  }

  getFixedFilterValues = props => {
    const { affiche } = props;

    let fixedFilterValues = {};
    if (affiche) {
      const organisersIds = _.get(affiche, 'organisersIds', []);
      const placesIds = _.get(affiche, 'placesIds', []);

      if (!_.isEmpty(organisersIds)) {
        fixedFilterValues.organiserId = organisersIds;
      }

      if (!_.isEmpty(placesIds)) {
        fixedFilterValues.placeId = placesIds;
      }
    }

    return fixedFilterValues;
  };

  renderCount() {
    return <span> ({this.state.count})</span>;
  }

  renderLoader() {
    return (
      <span>
        {' '}
        <span>
          <span styleName="events-count-loader-dot">.</span>
          <span styleName="events-count-loader-dot">.</span>
          <span styleName="events-count-loader-dot">.</span>
        </span>
      </span>
    );
  }

  render() {
    const { dataState } = this.state;

    switch (dataState) {
      case dataStates.loading:
        return this.renderLoader();
      case dataStates.loaded:
        return this.renderCount();
      case dataStates.notAsked:
      case dataStates.error:
        return null;
    }
  }
}

MobileFilterEventsCountChecker.propTypes = {
  filterFormValues: PropTypes.object,
  affiche: PropTypes.object,
};
MobileFilterEventsCountChecker.defaultProps = {
  filterFormValues: {},
  affiche: null,
};

export default connect(
  createStructuredSelector({
    filterFormValues: getFormValues('filter'),
  }),
)(MobileFilterEventsCountChecker);
