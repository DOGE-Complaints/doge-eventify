import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { compose, branch, renderComponent } from 'recompose';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { makeSelectIsPhone } from 'core/responsive';
import * as instanceActions from './instanceActions';
import makeFilterForm from './makeFilterForm';
import {
  Container,
  Main as LayoutMain,
  makeHeader as makeLayoutHeader,
  makeSidebar as makeLayoutSidebar,
} from './layout/components';
import defaultConfig from './defaultConfig';

const createSearchProvider = (initialConfig = {}) => {
  const config = _.merge({}, defaultConfig, initialConfig);

  if (!_.isString(config.instance) || _.isEmpty(config.instance)) {
    throw new TypeError(
      `searchProvider "instance" argument expecting a string but got ${
        config.instance
      }`,
    );
  }

  const LayoutHeader = makeLayoutHeader(config.instance);
  const LayoutSidebar = makeLayoutSidebar(config.instance);
  const FilterForm = makeFilterForm(config.instance);
  const { Header, MobileHeader, Sidebar } = config.filterComponents;
  const { MainComponent, MobileMainComponent } = config;

  class SearchProvider extends React.Component {
    constructor(props) {
      super(props);

      props.registerInstance(config.instance);
      props.initInstance(config);
    }

    renderFilterHeader() {
      const { isPhone } = this.props;
      const Component = isPhone ? MobileHeader : Header;

      return <Component />;
    }

    renderMain() {
      const { isPhone } = this.props;
      const Component = isPhone ? MobileMainComponent : MainComponent;

      return <Component />;
    }

    render() {
      return (
        <FilterForm>
          <Container>
            <LayoutHeader>{this.renderFilterHeader()}</LayoutHeader>

            <LayoutSidebar>
              <Sidebar />
            </LayoutSidebar>

            <LayoutMain>{this.renderMain()}</LayoutMain>
          </Container>
        </FilterForm>
      );
    }
  }
  SearchProvider.displayName = `SearchProvider${_.upperFirst(config.instance)}`;
  SearchProvider.propTypes = {
    registerInstance: PropTypes.func.isRequired,
    unregisterInstance: PropTypes.func.isRequired,
    initInstance: PropTypes.func.isRequired,
    dispatch: PropTypes.func.isRequired,

    isPhone: PropTypes.bool,
  };
  SearchProvider.defaultProps = {
    isPhone: false,
  };

  const connector = connect(
    createStructuredSelector({
      isPhone: makeSelectIsPhone(),
    }),
    dispatch => {
      return {
        registerInstance: instance =>
          dispatch(instanceActions.registerInstance(instance)),
        unregisterInstance: instance =>
          dispatch(instanceActions.unregisterInstance(instance)),
        initInstance: instance =>
          dispatch(instanceActions.initInstance(instance)),
        dispatch,
      };
    },
  );
  const ConnectedSearchProvider = connector(SearchProvider);
  // ConnectedSearchProvider.defaultProps = config;
  return ConnectedSearchProvider;
};

export default createSearchProvider;
