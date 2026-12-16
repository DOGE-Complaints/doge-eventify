/**
 * EmbeddedEventsView
 */

import React from 'react';
import PropTypes from 'prop-types';
import Helmet from 'react-helmet';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import { createStructuredSelector } from 'reselect';
import { connect } from 'react-redux';
import { Field, getFormValues, change } from 'redux-form';
import { compose } from 'recompose';
import _ from 'lodash';

import withUIFlags from 'containers/UIFlags';
import { addNotification } from 'core/notifications';
import { withViewport } from 'core/responsive';
import { makeSelectUserLanguages } from 'services/api/selectors';
import langs from 'constants/langs';
import { actions as modalAction } from 'containers/ModalProvider';
import EventsViewListOld from 'components/EventsViewListOld';
import EventsViewList from 'components/EventsViewList';
import {
  Container,
  Header,
  Sidebar,
  Content,
} from 'components/EventsViewLayout';
import Pagination from 'components/Pagination';
import EventsViewHeader from 'components/EventsViewHeader';
import { AgeCategoryEnum } from 'core/evt-enums';
import FeatureComingSoonModal from 'components/FeatureComingSoonModal';
import AutoHideStickyHeader from 'components/AutoHideStickyHeader';
import EventsViewMobileInputSearch from 'components/EventsViewMobileInputSearch';
import {
  makeSelectIsDataNotAsked,
  makeSelectIsDataLoading,
  makeSelectIsDataLoaded,
  makeSelectIsDataError,
  makeSelectInstances,
  makeSelectPaginatedInstances,
  makeSelectCurrentPage,
  makeSelectTotalPages,
  makeSelectTotalEvents,
  makeSelectCurrentCount,
  makeSelectIsAllPagesLoaded,
  makeSelectParams,
  makeSelectIsNewRequest,
  makeSelectIsInitialLoad,
} from 'containers/EventsView/selectors';
import {
  loadInstancesNextPage as loadInstancesNextPageAction,
  loadInstancesByPage as loadInstancesByPageAction,
  cancelLoadInstances as cancelLoadInstancesAction,
  loadInstances as loadInstancesAction,
} from 'containers/EventsView/actions';
import messages from 'containers/EventsView/messages';
import FilterForm from 'containers/EventsView/Form';
import EmbeddedEventsViewSidebar from './Sidebar';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  viewport: PropTypes.object.isRequired,
  loadInstances: PropTypes.func.isRequired,
  loadInstancesNextPage: PropTypes.func.isRequired,
  loadInstancesByPage: PropTypes.func.isRequired,
  cancelLoadInstances: PropTypes.func.isRequired,
  changeAgeCategories: PropTypes.func.isRequired,
  changeLanguages: PropTypes.func.isRequired,
  showFeatureModal: PropTypes.func.isRequired,

  instances: PropTypes.arrayOf(PropTypes.object),
  points: PropTypes.arrayOf(PropTypes.object),
  paginatedInstances: PropTypes.object,
  formValues: PropTypes.object,
  isDataNotAsked: PropTypes.bool,
  isDataLoading: PropTypes.bool,
  isAllPagesLoaded: PropTypes.bool,
  userLanguages: PropTypes.array,
  UIFlags: PropTypes.object,
  isNewRequest: PropTypes.bool,
  isInitialLoad: PropTypes.bool,
  affiche: PropTypes.object,
  currentPage: PropTypes.number,
  currentCount: PropTypes.number,
  totalPages: PropTypes.number,
  totalEvents: PropTypes.number,
};
const defaultProps = {
  instances: [],
  points: [],
  paginatedInstances: {},
  formValues: {},
  isDataNotAsked: false,
  isDataLoading: false,
  isAllPagesLoaded: false,
  userLanguages: [],
  UIFlags: {},
  isNewRequest: false,
  isInitialLoad: true,
  affiche: {},
  currentPage: 1,
  currentCount: 12,
  totalPages: 1,
  totalEvents: 0,
};

class EmbeddedEventsView extends React.Component {
  constructor(props) {
    super(props);

    this.limit = 12;

    this.debouncedRequestInstances = _.debounce(this.requestInstances, 300);
  }

  componentDidMount() {
    const { instances, UIFlags } = this.props;

    if (_.isEmpty(instances)) {
      this.requestInstances();
    }

    const langDialogShown = _.get(UIFlags, 'langDialogShown', false);
    if (langDialogShown) this.setFilterLangsFromUserLangs();
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { formValues, viewport, UIFlags } = this.props;
    const { isMobile } = viewport;

    const langDialogShown = _.get(UIFlags, 'langDialogShown', false);
    const nextlangDialogShown = _.get(
      nextProps.UIFlags,
      'langDialogShown',
      false,
    );
    if (langDialogShown !== nextlangDialogShown) {
      this.setFilterLangsFromUserLangs();
    }

    if (isMobile && !_.isEqual(formValues, nextProps.formValues)) {
      this.debouncedRequestInstances();
    } else {
      // auto update only by sidebar fields
      const sidebarFieldsKeys = ['formatId', 'tags'];
      const sideBarFormValues = _.pick(formValues, sidebarFieldsKeys);
      const nextSideBarFormValues = _.pick(
        nextProps.formValues,
        sidebarFieldsKeys,
      );
      if (!_.isEqual(sideBarFormValues, nextSideBarFormValues)) {
        this.requestInstances();
      }
    }
  }

  setFilterLangsFromUserLangs = () => {
    const { formValues, userLanguages, changeLanguages } = this.props;

    if (_.isEmpty(_.get(formValues, 'languages'))) {
      const userLanguagesValues = _.map(
        langs.filterBy('code', userLanguages),
        'code',
      );
      changeLanguages(userLanguagesValues);
    }
  };

  getFixedFilterValues = () => {
    const { affiche } = this.props;

    let fixedFilterValues = { organiserId: [], placeId: [] };
    if (affiche) {
      const organisersIds = _.get(affiche, 'organisersIds', []);
      const placesIds = _.get(affiche, 'placesIds', []);

      fixedFilterValues.organiserId = organisersIds;
      fixedFilterValues.placeId = placesIds;
    }

    return fixedFilterValues;
  };

  requestInstances = () => {
    this.props.cancelLoadInstances();
    return this.props.loadInstances(this.getFixedFilterValues(), this.limit);
  };

  loadInstancesNextPage = () => {
    this.props.loadInstancesNextPage(this.getFixedFilterValues(), this.limit);
  };

  loadInstancesByPage = page => {
    this.props.loadInstancesByPage(
      this.getFixedFilterValues(),
      this.limit,
      page,
    );
  };

  addCategoryToFilter = category => {
    const { changeAgeCategories, formValues, intl } = this.props;
    const ageCategories = _.get(formValues, 'ageCategories', []);
    if (!ageCategories.includes(category)) {
      changeAgeCategories(
        [...ageCategories, category],
        intl.formatMessage(AgeCategoryEnum.of(category).translate),
      );
    }
  };

  handleUpdateEvents = () => this.requestInstances();

  getAutosuggestFilterString = () => {
    const { affiche } = this.props;
    const organisersIds = _.get(affiche, 'organisersIds', []);

    return _.isEmpty(organisersIds)
      ? ''
      : `organiserId:in:${organisersIds.join(' ')}`;
  };

  renderForDesktop() {
    const {
      paginatedInstances,
      points,
      isDataNotAsked,
      isInitialLoad,
      showFeatureModal,
      affiche,
    } = this.props;
    const formats = affiche ? _.get(affiche, 'formats', null) : null;
    const tags = affiche ? _.get(affiche, 'tags', null) : null;
    const showHorizontalFilters = _.get(
      affiche,
      'searchConfig.showHorizontalFilters',
      true,
    );
    const showVerticalFilters = _.every([
      _.get(affiche, 'searchConfig.showVerticalFilters', true),
      _.some([
        _.get(affiche, 'searchConfig.showMap', true),
        _.get(affiche, 'searchConfig.showCities', true),
        _.get(affiche, 'searchConfig.showPlaces', true),
        _.get(affiche, 'searchConfig.showFormats', true),
        _.get(affiche, 'searchConfig.showTags', true),
      ]),
    ]);
    const showEventCardLocation = _.get(
      affiche,
      'searchConfig.showEventCardLocation',
      true,
    );
    const showOrganiserTitleInCards = _.get(
      affiche,
      'searchConfig.showOrganiserTitleInCards',
      false,
    );

    return (
      <FilterForm>
        <Container>
          {showHorizontalFilters && (
            <Header>
              <AutoHideStickyHeader container={this}>
                <EventsViewHeader
                  updateEvents={this.handleUpdateEvents}
                  autosuggestFilterString={this.getAutosuggestFilterString()}
                  uiConfig={_.get(affiche, 'searchConfig')}
                  openSuggestionInNewTab
                />
              </AutoHideStickyHeader>
            </Header>
          )}

          {showVerticalFilters && (
            <Sidebar>
              <EmbeddedEventsViewSidebar
                tags={tags}
                formats={formats}
                uiConfig={_.get(affiche, 'searchConfig')}
                points={points}
              />
            </Sidebar>
          )}

          <Content wide={!showVerticalFilters}>
            <EventsViewListOld
              emptyListMessage={messages.emptyList}
              onEventAgeCategoryClick={this.addCategoryToFilter}
              onSaveEvent={showFeatureModal}
              pages={paginatedInstances}
              showHolders={isDataNotAsked || isInitialLoad}
              showEventCardLocation={showEventCardLocation}
              openInNewTab={false}
              smCols={showVerticalFilters ? 2 : 3}
              mdCols={showVerticalFilters ? 3 : 4}
              showOrganiserTitleInCards={showOrganiserTitleInCards}
              isEmbedded
            />

            {this.renderPaging()}
          </Content>
        </Container>
      </FilterForm>
    );
  }

  renderEventsViewMobileInputSearch = ({ input, style }) => {
    const { affiche } = this.props;
    const mobileFilterUrl = `/m-filter?affiche-id=${affiche.id}`;
    return (
      <EventsViewMobileInputSearch
        {...input}
        style={style}
        mobileFilterUrl={mobileFilterUrl}
      />
    );
  };

  renderForMobile() {
    const { affiche, instances, isDataLoading, isNewRequest } = this.props;
    const flattenInstances = _.flatten(instances);
    const showOrganiserTitleInCards = _.get(
      affiche,
      'searchConfig.showOrganiserTitleInCards',
      false,
    );

    return (
      <div style={{ padding: '0 16px' }}>
        <FilterForm>
          <Field
            name="searchQuery"
            style={{ marginBottom: 8 }}
            component={this.renderEventsViewMobileInputSearch}
          />
        </FilterForm>

        {!isNewRequest && (
          <EventsViewList
            list={flattenInstances}
            openInNewTab={false}
            showOrganiserTitleInCards={showOrganiserTitleInCards}
            isEmbedded
          />
        )}

        {_.isEmpty(flattenInstances) &&
          !isDataLoading && (
            <p style={{ textAlign: 'center' }}>
              <FormattedMessage {...messages.emptyList} />
            </p>
          )}
      </div>
    );
  }

  renderPaging() {
    const {
      instances,
      currentPage,
      currentCount,
      totalPages,
      totalEvents,
      isDataLoading,
      viewport: { isMobile },
    } = this.props;
    const style = isMobile ? { padding: '0 16px' } : {};
    const showPaging = totalPages > 1;

    return (
      showPaging && (
        <Pagination
          loadItemsByPage={this.loadInstancesByPage}
          limit={this.limit}
          currentPage={currentPage}
          currentCount={currentCount}
          currentNumberOfItems={instances.length}
          totalPages={totalPages}
          totalItems={totalEvents}
          isLoading={isDataLoading}
          style={style}
          withLoadMore
          onLoadMoreClick={this.loadInstancesNextPage}
        />
      )
    );
  }

  render() {
    const { viewport: { isMobile } } = this.props;
    const mainContent = isMobile
      ? this.renderForMobile()
      : this.renderForDesktop();
    return (
      <div style={{ padding: '8px 0' }}>
        {mainContent}

        {isMobile && this.renderPaging()}
      </div>
    );
  }
}

EmbeddedEventsView.propTypes = propTypes;
EmbeddedEventsView.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  formValues: getFormValues('filter'),
  instances: makeSelectInstances(),
  paginatedInstances: makeSelectPaginatedInstances(),
  currentPage: makeSelectCurrentPage(),
  currentCount: makeSelectCurrentCount(),
  totalPages: makeSelectTotalPages(),
  totalEvents: makeSelectTotalEvents(),
  isAllPagesLoaded: makeSelectIsAllPagesLoaded(),
  isDataNotAsked: makeSelectIsDataNotAsked(),
  isDataLoading: makeSelectIsDataLoading(),
  isDataLoaded: makeSelectIsDataLoaded(),
  isDataError: makeSelectIsDataError(),
  requestParams: makeSelectParams(),
  userLanguages: makeSelectUserLanguages(),
  isNewRequest: makeSelectIsNewRequest(),
  isInitialLoad: makeSelectIsInitialLoad(),
});

function mapDispatchToProps(dispatch) {
  return {
    loadInstances: (fixedFilterValues, limit) =>
      dispatch(
        loadInstancesAction({
          filterDemoProfiles: false,
          fixedFilterValues,
          limit,
          ignoreStatus: true,
        }),
      ),
    loadInstancesNextPage: (fixedFilterValues, limit) =>
      dispatch(
        loadInstancesNextPageAction({
          filterDemoProfiles: false,
          fixedFilterValues,
          limit,
          ignoreStatus: true,
        }),
      ),
    loadInstancesByPage: (fixedFilterValues, limit, page) =>
      dispatch(
        loadInstancesByPageAction({
          filterDemoProfiles: false,
          fixedFilterValues,
          limit,
          page,
          ignoreStatus: true,
        }),
      ),
    cancelLoadInstances: () => dispatch(cancelLoadInstancesAction()),
    changeLanguages: languages =>
      dispatch(change('filter', 'languages', languages)),
    changeAgeCategories: (value, newValueTranslate) => {
      dispatch(
        addNotification({
          message: `You have added age category "${
            newValueTranslate
          }" to your filter`,
          status: 'default',
          dismissible: true,
          dismissAfter: 4000,
        }),
      );
      dispatch(change('filter', 'ageCategories', value));
    },
    showFeatureModal: () =>
      dispatch(
        modalAction.showModal({
          component: FeatureComingSoonModal,
        }),
      ),
  };
}

export default compose(
  withViewport(),
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
  withUIFlags,
)(EmbeddedEventsView);
