import React from 'react';
import { connect } from 'react-redux';
import { page } from 'page-hocs';
import { submit, initialize } from 'redux-form';
import _ from 'lodash';

import langs from 'constants/langs';
import {
  makeSelectCities,
  makeSelectUserLanguages,
} from 'services/api/selectors';
import { selectors as UIFlagsSelectors } from 'containers/UIFlags';
import { loadInstances } from 'containers/EventsView/actions';
import { makeSelectNearestCity } from 'containers/EventsView/selectors';
import EventsView from 'containers/EventsView';
import filterQueryEncoder from 'containers/EventsView/filterQueryEncoder';
import { getBoundsByCenterAndRadius } from 'utils/geo';
import { Router } from 'routes';

const citiesSelector = makeSelectCities();
const nearestCitySelector = makeSelectNearestCity();
const userLangsSelector = makeSelectUserLanguages();
const uiFlagsSelector = UIFlagsSelectors.makeSelectUIFlags();

class Events extends React.Component {
  static async getInitialProps(context) {
    const { query, store } = context;
    const state = store.getState();
    const cities = citiesSelector(state);

    const initialFormValues = filterQueryEncoder.parse(query.filter);

    /**
     * If initial city empty use nearest city
     */
    if (_.isNil(initialFormValues.cityId)) {
      const nearestCity = nearestCitySelector(state);
      initialFormValues.cityId = _.get(nearestCity, 'id');
    }

    /**
     * If initial mapBounds empty use city bounds
     */
    if (_.isEmpty(initialFormValues.mapBounds) && initialFormValues.cityId) {
      const city = _.find(cities, ['id', initialFormValues.cityId]) || {};
      initialFormValues.mapBounds = getBoundsByCenterAndRadius({
        ...city,
        radius: city.zoom,
      });
    }

    /**
     * If user select langs and initial langs empty use user langs
     */
    const uiFlags = uiFlagsSelector(state);
    if (uiFlags.langDialogShown && _.isEmpty(initialFormValues.languages)) {
      const userLangs = userLangsSelector(state);
      initialFormValues.languages = _.map(
        langs.filterBy('code', userLangs),
        'code',
      );
    }

    await store.dispatch(initialize('filter', initialFormValues));

    await store.dispatch(loadInstances());

    return {
      initialFormValues,
    };
  }

  handleUpdateEvents = () => {
    this.props.submitForm();
  };

  handleSubmitFilterForm = formValues => {
    const { url } = this.props;
    const stringifiedFilterValues = filterQueryEncoder.stringify(formValues);

    if (stringifiedFilterValues !== url.query.filter) {
      Router.pushRoute(
        'events',
        {
          ...url.query,
          filter: _.isEmpty(stringifiedFilterValues)
            ? null
            : stringifiedFilterValues,
        },
        { shallow: true },
      );
    }
  };

  handleFilterFormChange = (values, d, form, prevValues) => {
    const sidebarFilterChange = _.some([
      _.isEqual(values.tags, prevValues.tags),
      _.isEqual(values.formatId, prevValues.formatId),
    ]);

    if (sidebarFilterChange) {
      this.props.submitForm();
    }
  };

  render() {
    return (
      <EventsView
        onFormChange={this.handleFilterFormChange}
        onFormSubmit={this.handleSubmitFilterForm}
        handleUpdateEvents={this.handleUpdateEvents}
      />
    );
  }
}

export default page({
  loadData: {
    formats: true,
    tags: true,
    cities: true,
    places: true,
  },
})(
  connect(null, dispatch => ({
    submitForm: () => dispatch(submit('filter')),
  }))(Events),
);
