/**
 * ListView
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import axios from 'axios';
import moment from 'moment';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import { words } from 'commonMessages';
import LoadMoreButton from 'components/LoadMoreButton';
import PoweredBy from 'components/PoweredBy';
import { Tabs, TabList, Tab, TabPanel } from 'components/Tabs';
import {
  EventInstanceCardSmall,
  EventInstanceCardHorizontal,
} from 'components/EventInstanceCard';
import CalendarPlaceholder from 'components/CalendarPlaceholder';
import { STATUS } from '../constants';
import messages from '../messages';
import '../styles.scss';

const propTypes = {
  onLoadEventsInstances: PropTypes.func.isRequired,

  isMobile: PropTypes.bool,
  organiserId: PropTypes.number,
  showPoweredBy: PropTypes.bool,
  ignoreStatus: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  isMobile: false,
  organiserId: null,
  showPoweredBy: false,
  ignoreStatus: false,
  isEmbedded: false,
};

export class ListView extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      listCurrentInstances: null,
      listPastInstances: null,
      listInstancesLoading: false,
      currentView: 'current',
    };

    this.listCurrentInstancesPage = 0;
    this.allListCurrentInstancesLoaded = false;
    this.listPastInstancesPage = 0;
    this.allListPastInstancesLoaded = false;
    this.initialLoad = true;
  }

  componentDidMount() {
    this.loadOrganiserListCurrentEventsInstances();
  }

  loadOrganiserEventsInstances = (params = {}) => {
    const { organiserId, ignoreStatus } = this.props;
    const url = `${EvtConfig.stage.apiRootUrl}/locatedEventViews`;

    const finalParams = {
      limit: 4,
      filter: `organiserId:=:${organiserId}`,
      order: 'calcDate',
      ignoreStatus: _.toNumber(ignoreStatus),
      ...params,
    };

    return axios.get(url, {
      headers: { 'Content-Type': 'application/json' },
      params: finalParams,
    });
  };

  loadOrganiserListCurrentEventsInstances = () => {
    const { onLoadEventsInstances } = this.props;

    this.setState({
      listInstancesLoading: true,
    });

    const params = {
      dateFrom: moment().format('YYYY-MM-DD'),
      page: this.listCurrentInstancesPage + 1,
    };

    this.loadOrganiserEventsInstances(params)
      .then(resp => {
        const totalPages = _.toNumber(resp.headers['x-total-pages']);
        const currentPage = _.toNumber(resp.headers['x-current-page']);
        const count = _.toNumber(resp.headers['x-count']);

        this.listCurrentInstancesPage = currentPage;

        if (currentPage === totalPages || count === 0) {
          this.allListCurrentInstancesLoaded = true;
        }

        if (this.initialLoad && _.isEmpty(resp.data)) {
          this.loadOrganiserListPastEventsInstances(true);
          this.initialLoad = false;
        } else {
          this.setState(prevState => ({
            listCurrentInstances: _.isArray(prevState.listCurrentInstances)
              ? [...prevState.listCurrentInstances, ...resp.data]
              : resp.data,
            listInstancesLoading: false,
          }));
        }

        onLoadEventsInstances(STATUS.SUCCESS);
      })
      .catch(() => {
        this.setState({
          listInstancesLoading: false,
        });

        onLoadEventsInstances(STATUS.ERROR);
      });
  };

  loadOrganiserListPastEventsInstances = (switchToPast = false) => {
    const { onLoadEventsInstances } = this.props;

    this.setState({
      listInstancesLoading: true,
    });

    const params = {
      dateFrom: '2017-01-01',
      dateTo: moment().format('YYYY-MM-DD'),
      page: this.listPastInstancesPage + 1,
      order: '-date',
    };

    this.loadOrganiserEventsInstances(params)
      .then(resp => {
        const totalPages = _.toNumber(resp.headers['x-total-pages']);
        const currentPage = _.toNumber(resp.headers['x-current-page']);
        const count = _.toNumber(resp.headers['x-count']);

        this.listPastInstancesPage = currentPage;

        if (currentPage === totalPages || count === 0) {
          this.allListPastInstancesLoaded = true;
        }

        this.setState(prevState => ({
          listPastInstances: _.isArray(prevState.listPastInstances)
            ? [...prevState.listPastInstances, ...resp.data]
            : resp.data,
          listInstancesLoading: false,
          currentView: switchToPast ? 'past' : prevState.currentView,
        }));

        onLoadEventsInstances(STATUS.SUCCESS);
      })
      .catch(() => {
        this.setState({
          listInstancesLoading: false,
        });

        onLoadEventsInstances(STATUS.ERROR);
      });
  };

  handleChangeEventsListTab = tabIndex => {
    if (tabIndex === 0 && _.isEmpty(this.state.listCurrentInstances)) {
      this.loadOrganiserListCurrentEventsInstances();

      this.setState({
        currentView: 'current',
      });
    }
    if (tabIndex === 1 && _.isEmpty(this.state.listPastInstances)) {
      this.loadOrganiserListPastEventsInstances();

      this.setState({
        currentView: 'past',
      });
    }
  };

  renderListItem = ({ instance }) => {
    const { isMobile, isEmbedded } = this.props;

    const key = `${instance.eventId}-${instance.eventInstanceId}-${
      instance.date
    }`;
    return isMobile ? (
      <EventInstanceCardSmall
        key={key}
        instance={instance}
        openInNewTab={!isEmbedded}
        isEmbedded={isEmbedded}
      />
    ) : (
      <EventInstanceCardHorizontal
        key={key}
        instance={instance}
        openInNewTab={!isEmbedded}
        isEmbedded={isEmbedded}
      />
    );
  };

  renderList = (listType = 'current') => {
    const { showPoweredBy, isMobile } = this.props;
    const listInstances =
      listType === 'current'
        ? this.state.listCurrentInstances
        : this.state.listPastInstances;
    const allListInstancesLoaded =
      listType === 'current'
        ? this.allListCurrentInstancesLoaded
        : this.allListPastInstancesLoaded;

    const buttonStyle = isMobile ? { marginTop: 16 } : null;

    return (
      <div styleName="list-container-inner">
        {_.isArray(listInstances) && !_.isEmpty(listInstances) ? (
          listInstances.map(instance => this.renderListItem({ instance }))
        ) : (
          <div styleName="no-events">
            <FormattedMessage {...messages.noEventsAtTheMoment} />
          </div>
        )}

        {!allListInstancesLoaded && (
          <LoadMoreButton
            onClick={
              listType === 'current'
                ? this.loadOrganiserListCurrentEventsInstances
                : this.loadOrganiserListPastEventsInstances
            }
            style={buttonStyle}
          />
        )}

        {showPoweredBy && <PoweredBy />}
      </div>
    );
  };

  render() {
    const { listInstancesLoading, currentView } = this.state;
    const tabIndex = currentView === 'current' ? 0 : 1;

    return listInstancesLoading ? (
      <CalendarPlaceholder type="list" />
    ) : (
      <div>
        <Tabs defaultIndex={tabIndex} onSelect={this.handleChangeEventsListTab}>
          <TabList>
            <Tab>
              <FormattedMessage {...words.current} />
            </Tab>
            <Tab>
              <FormattedMessage {...words.past} />
            </Tab>
          </TabList>

          <TabPanel>{this.renderList('current')}</TabPanel>

          <TabPanel>{this.renderList('past')}</TabPanel>
        </Tabs>
      </div>
    );
  }
}

ListView.propTypes = propTypes;
ListView.defaultProps = defaultProps;

export default ListView;
