/**
 *
 * OrganiserEvents
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import _ from 'lodash';
import axios from 'axios';
import { createSelector } from 'reselect';

import { MediaQuery } from 'core/responsive';
import EvtConfig from 'core/evt-config';
import { organiserActions } from 'services/api/actions';
import {
  makeSelectOrganisers,
  makeSelectIsAuthenticated,
  makeSelectUserOrganisers,
} from 'services/api/selectors';
import { withTranslate } from 'containers/Translate';
import ComponentLoading from 'core/components/ComponentLoading';
import { withViewport } from 'core/responsive';

import ViewModeSwitcher from 'components/ViewModeSwitcher';
import NoEventsPlaceholder from './NoEventsPlaceholder';
import { MonthView } from './components/MonthView';
import { ListView } from './components/ListView';
import { WeekView } from './components/WeekView';
import { STATUS } from './constants';
import './styles.scss';

const propTypes = {
  organiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    .isRequired,
  loadOrganiserEntities: PropTypes.func.isRequired,
  translate: PropTypes.func.isRequired,
  viewport: PropTypes.object.isRequired,

  organiserTitle: PropTypes.object,
  showPoweredBy: PropTypes.bool,
  showNoEventsPlaceholder: PropTypes.bool,
  defaultViewMode: PropTypes.string,
  calendarWithSubscribeControl: PropTypes.bool,
  ignoreStatus: PropTypes.bool,
  isAuthenticated: PropTypes.bool,
  userOrganisers: PropTypes.array,
};

const defaultProps = {
  organiserTitle: null,
  showPoweredBy: false,
  showNoEventsPlaceholder: false,
  defaultViewMode: 'week',
  calendarWithSubscribeControl: false,
  ignoreStatus: false,
  isAuthenticated: false,
  userOrganisers: [],
};

export class OrganiserEvents extends React.PureComponent {
  constructor(props) {
    super(props);

    const { viewport: { isMobile } } = props;

    this.state = {
      viewMode: isMobile ? 'month' : props.defaultViewMode,
      status: STATUS.PENDING,
      entities: {},
      events: {},
      calendarSelectEventsOptions: [],
      initialLoad: true,
    };

    this.containerStyle = null;
  }

  componentDidMount() {
    this.handleLoadData(this.props.organiserId);
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.organiserId !== this.props.organiserId)
      this.handleLoadData(nextProps.organiserId);
  }

  handleLoadData = organiserId => {
    const { viewport: { isMobile }, defaultViewMode } = this.props;
    const promises = [
      this.loadOrganiserEntities(organiserId),
      this.loadOrganiserEvents(organiserId),
    ];

    Promise.all(promises)
      .then(() => {
        this.setState({
          viewMode: isMobile ? 'month' : defaultViewMode,
          status: STATUS.SUCCESS,
          initialLoad: true,
        });
      })
      .catch(() => {
        this.setState({
          status: STATUS.ERROR,
        });
      });
  };

  handleViewModeChange = viewMode => {
    this.setState({
      viewMode,
    });
  };

  loadOrganiserEntities = organiserId => {
    const { loadOrganiserEntities } = this.props;

    return loadOrganiserEntities(organiserId).then(resp => {
      this.setState({
        entities: _.get(resp, 'payload.rawResponse', {}),
      });
    });
  };

  loadOrganiserEvents = organiserId => {
    const url = `${EvtConfig.stage.apiRootUrl}/organisers/${
      organiserId
    }/events`;
    const params = {
      headers: {
        'Content-Type': 'application/json',
      },
      params: {
        limit: 0,
        showPastEvents: 1,
        fields: 'id,title,holidayBreaks',
        filter: 'published:=:1,status:=:APPROVED',
      },
    };

    return axios.get(url, params).then(({ data }) => {
      this.setState({
        events: data,
        calendarSelectEventsOptions: data.map(this.eventToSelectOption),
      });
    });
  };

  handleLoadEventsInstances = (status, isEmpty = false) => {
    const { initialLoad } = this.state;
    const viewModeIsWeek = this.state.viewMode === 'week';
    const viewModeIsCalendar = this.state.viewMode === 'month';

    let viewMode = null;
    let initialLoadState = false;
    if (initialLoad && viewModeIsWeek && isEmpty) {
      viewMode = 'month';
      initialLoadState = true;
    } else if (initialLoad && viewModeIsCalendar && isEmpty) {
      viewMode = 'list';
      initialLoadState = true;
    }

    this.setState(prevState => ({
      status,
      viewMode: viewMode ? viewMode : prevState.viewMode,
      initialLoad: initialLoadState,
    }));
  };

  eventToSelectOption = ({ title, id, ...rest }) => {
    const finalTitle = _.omitBy(title, _.isNil);
    return {
      ...rest,
      value: id,
      label: this.props.translate(finalTitle),
    };
  };

  storeContainerRef = containerNode => {
    this.containerNode = containerNode;
    this.containerStyle = _.isElement(containerNode)
      ? {
          minHeight: containerNode.offsetHeight,
        }
      : null;
  };

  renderAll() {
    const {
      organiserId,
      organiserTitle,
      calendarWithSubscribeControl,
      showPoweredBy,
      viewport: { isMobile },
      ignoreStatus,
      isAuthenticated,
      userOrganisers,
      isEmbedded,
    } = this.props;
    const {
      viewMode,
      entities,
      calendarSelectEventsOptions,
      initialLoad,
    } = this.state;
    const controlProps = {
      organiserId,
      organiserTitle,
    };
    const display = initialLoad ? 'none' : 'block';
    const showAddEvent =
      _.find(userOrganisers, ['id', organiserId]) && isAuthenticated;

    return (
      <div
        ref={this.storeContainerRef}
        styleName="container"
        style={{ ...this.containerStyle, display }}
      >
        <ViewModeSwitcher
          styleName="heading"
          currentMode={viewMode}
          onChange={this.handleViewModeChange}
          withHeading
          withSubscribeControl={calendarWithSubscribeControl}
          showAddEvent={showAddEvent}
          controlProps={controlProps}
          withoutWeek={isMobile}
        />
        {viewMode === 'week' && (
          <WeekView
            organiserId={organiserId}
            showPoweredBy={showPoweredBy}
            entities={entities}
            calendarSelectEventsOptions={calendarSelectEventsOptions}
            onLoadEventsInstances={this.handleLoadEventsInstances}
            ignoreStatus={ignoreStatus}
            isEmbedded={isEmbedded}
          />
        )}
        {viewMode === 'month' && (
          <MonthView
            organiserId={organiserId}
            showPoweredBy={showPoweredBy}
            entities={entities}
            calendarSelectEventsOptions={calendarSelectEventsOptions}
            onLoadEventsInstances={this.handleLoadEventsInstances}
            ignoreStatus={ignoreStatus}
            isEmbedded={isEmbedded}
          />
        )}
        {viewMode === 'list' && (
          <MediaQuery maxWidth={767}>
            {isMobile => (
              <ListView
                organiserId={organiserId}
                showPoweredBy={showPoweredBy}
                onLoadEventsInstances={this.handleLoadEventsInstances}
                isMobile={isMobile}
                ignoreStatus={ignoreStatus}
                isEmbedded={isEmbedded}
              />
            )}
          </MediaQuery>
        )}
      </div>
    );
  }

  render() {
    const { showNoEventsPlaceholder } = this.props;
    const { status, events, initialLoad } = this.state;
    const noEvents = _.isEmpty(events);

    let returnValue;

    if (status === STATUS.SUCCESS && noEvents && showNoEventsPlaceholder) {
      returnValue = <NoEventsPlaceholder />;
    } else if (status === STATUS.SUCCESS) {
      returnValue = initialLoad ? (
        <div style={{ textAlign: 'center', padding: '32px 16px' }}>
          <ComponentLoading />
          {this.renderAll()}
        </div>
      ) : (
        this.renderAll()
      );
    } else if (status === STATUS.PENDING) {
      returnValue = (
        <div style={{ textAlign: 'center', padding: '32px 16px' }}>
          <ComponentLoading />
        </div>
      );
    } else {
      returnValue = null;
    }

    return returnValue;
  }
}

OrganiserEvents.propTypes = propTypes;
OrganiserEvents.defaultProps = defaultProps;

const organiserIdSelector = (state, props) => _.get(props, 'organiserId');

const selectOrganiserTitleById = createSelector(
  makeSelectOrganisers(),
  organiserIdSelector,
  (organisers, id) => _.get(organisers, [id, 'title'], null),
);

function mapStateToProps(state, props) {
  return {
    organiserTitle: selectOrganiserTitleById(state, props),
    isAuthenticated: makeSelectIsAuthenticated()(state),
    userOrganisers: makeSelectUserOrganisers()(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadOrganiserEntities(id) {
      return dispatch(organiserActions.loadEntities(id));
    },
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  withTranslate(withViewport()(OrganiserEvents)),
);
