/* eslint-disable react/prop-types */
import React from 'react';
import { createSelector } from 'reselect';
import _ from 'lodash';

import {
  loadFormats,
  loadFormatsTree,
  loadTagsTree,
  loadAllTagsTree,
  tagActions,
  loadAvailableCities,
  loadUserOrganisers,
  placeActions,
} from 'services/api/actions';

import {
  makeSelectFormatsTree,
  makeSelectFormats,
  makeSelectTags,
  makeSelectTagsTree,
  makeSelectCities,
  makeSelectUserOrganisersLoaded,
  makeSelectPlaces,
} from 'services/api/selectors';

const defaultOpts = {
  formats: false,
  tags: false,
  tagsAll: false,
  cities: false,
  places: false,
  userOrganisers: false,
};

const actionsMap = {
  formats: [loadFormats, loadFormatsTree],
  tags: [loadTagsTree, tagActions.load],
  tagsAll: [loadAllTagsTree, tagActions.load],
  cities: [loadAvailableCities],
  places: [placeActions.load],
  userOrganisers: [loadUserOrganisers],
};

const isNotEmpty = _.negate(_.isEmpty);

const makeSelectCitiesLoaded = () =>
  createSelector(makeSelectCities(), isNotEmpty);

const makeSelectPlacesLoaded = () =>
  createSelector(makeSelectPlaces(), isNotEmpty);

const makeSelectFormatsLoaded = () =>
  createSelector(makeSelectFormats(), isNotEmpty);

const makeSelectFormatsTreeLoaded = () =>
  createSelector(makeSelectFormatsTree(), isNotEmpty);

const makeSelectTagsLoaded = () => createSelector(makeSelectTags(), isNotEmpty);

const makeSelectTagsTreeLoaded = () =>
  createSelector(makeSelectTagsTree(), isNotEmpty);

const selectorsMap = {
  formats: [makeSelectFormatsLoaded, makeSelectFormatsTreeLoaded],
  tags: [makeSelectTagsTreeLoaded, makeSelectTagsLoaded],
  tagsAll: [makeSelectTagsTreeLoaded, makeSelectTagsLoaded],
  cities: [makeSelectCitiesLoaded],
  places: [makeSelectPlacesLoaded],
  userOrganisers: [makeSelectUserOrganisersLoaded],
};

const withLoadData = opts => Child => {
  const options = _.merge({}, defaultOpts, opts);
  const loadableItems = _.keys(_.pickBy(options, _.identity));
  const loadableActionsMap = _.pick(actionsMap, loadableItems);
  const loadableSelectorsMap = _.mapValues(
    _.pick(selectorsMap, loadableItems),
    selectors => selectors.map(makeSelector => makeSelector()),
  );

  return class PageContainer extends React.Component {
    static async getInitialProps(context) {
      const { store: { getState, dispatch } } = context;
      const state = getState();

      const promises = _.flatMap(loadableActionsMap, (actions, key) => {
        return _.map(actions, (action, actionIndex) => {
          if (_.has(selectorsMap, [key, actionIndex])) {
            const dataExist = loadableSelectorsMap[key][actionIndex](state);
            if (dataExist) return null;
          }
          return dispatch(action());
        });
      }).filter(o => !_.isNull(o));

      if (promises.length) {
        await Promise.all(promises);
      }

      /* Get Child initial props */
      let props = {};
      if (typeof Child.getInitialProps === 'function') {
        props = await Child.getInitialProps(context);
      }

      return props;
    }

    render() {
      return <Child {...this.props} />;
    }
  };
};

export default withLoadData;
