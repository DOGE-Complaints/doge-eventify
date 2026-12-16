/**
 * EventsView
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

import EvtConfig from 'core/evt-config';
import { push, makeSelectLocation } from 'core/router';
import withUIFlags from 'containers/UIFlags';
import { addNotification } from 'core/notifications';
import { withViewport } from 'core/responsive';
import { makeSelectUserLanguages } from 'services/api/selectors';
import langs from 'constants/langs';
import AddCityFormContainer from 'containers/AddCityFormContainer';
import { actions as modalAction } from 'containers/ModalProvider';
import EventsViewListOld from 'components/EventsViewListOld';
import EventsViewList from 'components/EventsViewList';
import Progressbar from 'components/Progressbar';
import {
  Container,
  Header,
  Sidebar,
  Content,
} from 'components/EventsViewLayout';
import Pagination from 'components/Pagination';
import EventsViewHeader from 'components/EventsViewHeader';
import EventsViewSidebar from 'components/EventsViewSidebar';
import { AgeCategoryEnum } from 'core/evt-enums';
import FeatureComingSoonModal from 'components/FeatureComingSoonModal';
import AutoHideStickyHeader from 'components/AutoHideStickyHeader';
import EventsViewMobileInputSearch from 'components/EventsViewMobileInputSearch';
import { CreateEventModal } from 'components/OrganiserWizard';
import EventsViewMap from 'components/EventsViewMap';
import { actionsMessages } from 'commonMessages';
import {
  makeSelectIsDataNotAsked,
  makeSelectIsDataLoading,
  makeSelectIsDataLoaded,
  makeSelectIsDataError,
  makeSelectInstances,
  makeSelectPoints,
  makeSelectPaginatedInstances,
  makeSelectCurrentPage,
  makeSelectTotalPages,
  makeSelectTotalEvents,
  makeSelectCurrentCount,
  makeSelectParams,
  makeSelectCityFromFilter,
  makeSelectViewMode,
  makeSelectIsNewRequest,
  makeSelectIsInitialLoad,
} from './selectors';
import {
  loadInstancesNextPage as loadInstancesNextPageAction,
  loadInstancesByPage as loadInstancesByPageAction,
  cancelLoadInstances as cancelLoadInstancesAction,
  loadInstances as loadInstancesAction,
} from './actions';
import messages from './messages';
import FilterForm from './Form';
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
  showAddCityModal: PropTypes.func.isRequired,
  showFeatureModal: PropTypes.func.isRequired,
  showCreateOrganiserModal: PropTypes.func.isRequired,
  pushTo: PropTypes.func.isRequired,
  location: PropTypes.object.isRequired,
  viewMode: PropTypes.oneOf(['list', 'map']).isRequired,

  instances: PropTypes.arrayOf(PropTypes.object),
  points: PropTypes.arrayOf(PropTypes.object),
  paginatedInstances: PropTypes.object,
  formValues: PropTypes.object,
  cityFromForm: PropTypes.object,
  isDataNotAsked: PropTypes.bool,
  isDataLoading: PropTypes.bool,
  userLanguages: PropTypes.array,
  UIFlags: PropTypes.object,
  isNewRequest: PropTypes.bool,
  isInitialLoad: PropTypes.bool,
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
  cityFromForm: null,
  isDataNotAsked: false,
  isDataLoading: false,
  userLanguages: [],
  UIFlags: {},
  isNewRequest: false,
  isInitialLoad: true,
  currentPage: 1,
  currentCount: 12,
  totalPages: 1,
  totalEvents: 0,
};

class EventsView extends React.Component {
  constructor(props) {
    super(props);

    this.debouncedRequestInstances = _.debounce(this.requestInstances, 300);

    this.limit = 12;
  }

  componentDidMount() {
    const { instances, isDataLoading } = this.props;

    if (this.getShowCreateOrganiserOptionFromLocation()) {
      _.delay(() => {
        this.props.showCreateOrganiserModal();
      }, 300);
    }

    if (_.isEmpty(instances) && !isDataLoading) {
      this.requestInstances();
    }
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
    if (langDialogShown !== nextlangDialogShown)
      this.setFilterLangsFromUserLangs();

    if (isMobile && !_.isEqual(formValues, nextProps.formValues)) {
      this.debouncedRequestInstances();
    } else {
      // auto update only by sidebar fields
      const sidebarFieldsKeys = ['mapBounds', 'placeId', 'formatId', 'tags'];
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

  getShowCreateOrganiserOptionFromLocation = () => {
    const { location } = this.props;
    const showCreateOrganiser = _.get(
      location,
      'query.showCreateOrganiser',
      false,
    );

    return _.isEmpty(showCreateOrganiser)
      ? false
      : showCreateOrganiser === 'true';
  };

  requestInstances = () => {
    this.props.cancelLoadInstances();
    return this.props.loadInstances(this.limit);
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

  renderForDesktop() {
    const {
      points,
      paginatedInstances,
      pushTo,
      isDataNotAsked,
      isInitialLoad,
      showAddCityModal,
      showFeatureModal,
      initialFormValues,
      onFormChange,
      onFormSubmit,
      cityFromForm,
    } = this.props;

    return (
      <FilterForm
        initialValues={initialFormValues}
        onChange={onFormChange}
        onSubmit={onFormSubmit}
      >
        <Container>
          <Header>
            <AutoHideStickyHeader container={this}>
              <EventsViewHeader updateEvents={this.handleUpdateEvents} />
            </AutoHideStickyHeader>
          </Header>

          <Sidebar>
            <EventsViewSidebar
              pushTo={pushTo}
              onAddCityClick={showAddCityModal}
              points={points}
              selectedCity={cityFromForm}
            />
          </Sidebar>

          <Content>
            <EventsViewListOld
              emptyListMessage={messages.emptyList}
              onEventAgeCategoryClick={this.addCategoryToFilter}
              onSaveEvent={showFeatureModal}
              pages={paginatedInstances}
              showHolders={isDataNotAsked || isInitialLoad}
              showOrganiserTitleInCards
              onlyApprovedOrganiserTitle
            />

            {this.renderPaging()}
          </Content>
        </Container>
      </FilterForm>
    );
  }

  renderEventsViewMobileInputSearch = ({ input, style }) => (
    <EventsViewMobileInputSearch {...input} style={style} />
  );

  renderMobileList() {
    const {
      instances,
      isDataLoading,
      isNewRequest,
      initialFormValues,
      onFormChange,
      onFormSubmit,
    } = this.props;
    const flattenInstances = _.flatten(instances);

    return (
      <div style={{ padding: '0 16px' }}>
        <FilterForm
          initialValues={initialFormValues}
          onChange={onFormChange}
          onSubmit={onFormSubmit}
        >
          <Field
            name="searchQuery"
            style={{ marginBottom: 8 }}
            component={this.renderEventsViewMobileInputSearch}
          />
        </FilterForm>

        {!isNewRequest && (
          <EventsViewList
            list={flattenInstances}
            showOrganiserTitleInCards
            onlyApprovedOrganiserTitle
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

  renderMobileMap() {
    const {
      showAddCityModal,
      points,
      pushTo,
      initialFormValues,
      onFormChange,
      onFormSubmit,
      cityFromForm,
    } = this.props;

    return (
      <FilterForm
        initialValues={initialFormValues}
        onChange={onFormChange}
        onSubmit={onFormSubmit}
      >
        <div style={{ padding: '0 16px' }}>
          <Field
            name="searchQuery"
            style={{ marginBottom: 8 }}
            component={this.renderEventsViewMobileInputSearch}
          />
        </div>

        <EventsViewMap
          styleName="mobile-map-container"
          selectedCity={cityFromForm}
          onAddCityClick={showAddCityModal}
          points={points}
          pushTo={pushTo}
          showSearchButton={false}
          gestureHandling="greedy"
          height="100%"
          showUserLocationButton
          alwaysUpdateBounds
        />
      </FilterForm>
    );
  }

  renderForMobile() {
    const { viewMode } = this.props;
    const isList = viewMode === 'list';

    return isList ? this.renderMobileList() : this.renderMobileMap();
  }

  renderPaging() {
    const {
      instances,
      currentPage,
      currentCount,
      totalPages,
      totalEvents,
      loadInstancesNextPage,
      loadInstancesByPage,
      isDataLoading,
      viewport: { isMobile },
    } = this.props;
    const style = isMobile ? { padding: '0 16px' } : {};
    const showPaging = totalPages > 1;

    return (
      showPaging && (
        <Pagination
          loadItemsByPage={loadInstancesByPage}
          limit={this.limit}
          currentPage={currentPage}
          currentCount={currentCount}
          currentNumberOfItems={instances.length}
          totalPages={totalPages}
          totalItems={totalEvents}
          isLoading={isDataLoading}
          style={style}
          withLoadMore
          onLoadMoreClick={loadInstancesNextPage}
        />
      )
    );
  }

  renderProgressbar() {
    const { isDataLoading } = this.props;
    return (
      <div styleName="progressbar">
        <Progressbar start={isDataLoading} />
      </div>
    );
  }

  render() {
    const { viewport, viewMode, intl: { formatMessage } } = this.props;
    const { isMobile } = viewport;
    const showPaging = isMobile && viewMode !== 'map';
    const mainContent = isMobile
      ? this.renderForMobile()
      : this.renderForDesktop();

    const metaTitle = formatMessage(messages.metaTitle);
    const metaDesc = formatMessage(messages.metaDescription);
    const meta = [
      { name: 'description', content: metaDesc },
      { property: 'og:title', content: metaTitle },
      { property: 'og:description', content: metaDesc },
      { property: 'og:type', content: 'website' },
      {
        property: 'og:image',
        content: EvtConfig.addAssetPrefix('/island.png'),
      },
      { property: 'og:image:width', content: '600' },
      { property: 'og:image:height', content: '477' },
      { property: 'og:url', content: EvtConfig.stage.origin },
      { property: 'og:site_name', content: 'Eventify life' },
    ];

    return (
      <div>
        <Helmet title={metaTitle} meta={meta} />

        {this.renderProgressbar()}

        {mainContent}

        {showPaging && this.renderPaging()}
      </div>
    );
  }
}

EventsView.propTypes = propTypes;
EventsView.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  cityFromForm: makeSelectCityFromFilter(),
  formValues: getFormValues('filter'),
  instances: makeSelectInstances(),
  points: makeSelectPoints(),
  paginatedInstances: makeSelectPaginatedInstances(),
  currentPage: makeSelectCurrentPage(),
  currentCount: makeSelectCurrentCount(),
  totalPages: makeSelectTotalPages(),
  totalEvents: makeSelectTotalEvents(),
  isDataNotAsked: makeSelectIsDataNotAsked(),
  isDataLoading: makeSelectIsDataLoading(),
  isDataLoaded: makeSelectIsDataLoaded(),
  isDataError: makeSelectIsDataError(),
  requestParams: makeSelectParams(),
  viewMode: makeSelectViewMode(),
  userLanguages: makeSelectUserLanguages(),
  isNewRequest: makeSelectIsNewRequest(),
  isInitialLoad: makeSelectIsInitialLoad(),
  location: makeSelectLocation(),
});

function mapDispatchToProps(dispatch) {
  return {
    loadInstances: limit => dispatch(loadInstancesAction({ limit })),
    loadInstancesNextPage: () => dispatch(loadInstancesNextPageAction()),
    loadInstancesByPage: page => dispatch(loadInstancesByPageAction({ page })),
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
    showAddCityModal: () =>
      dispatch(
        modalAction.showModal({
          titleIntl: actionsMessages.addNewCity,
          size: 'xmedium',
          children: <AddCityFormContainer />,
          theme: 'light',
        }),
      ),
    showFeatureModal: () =>
      dispatch(
        modalAction.showModal({
          component: FeatureComingSoonModal,
        }),
      ),
    pushTo: to => dispatch(push(to)),
    showCreateOrganiserModal: () =>
      dispatch(
        modalAction.showModal({
          component: CreateEventModal,
        }),
      ),
  };
}

export default compose(
  withViewport(),
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
  withUIFlags,
)(EventsView);
