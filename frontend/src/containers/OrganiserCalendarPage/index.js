/**
 *
 * OrganiserCalendarPage
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { createSelector, createStructuredSelector } from 'reselect';
import { connect } from 'react-redux';
import axios from 'axios';
import _ from 'lodash';
import urlParse from 'url-parse';

import EvtConfig from 'core/evt-config';
import ComponentLoading from 'core/components/ComponentLoading';
import OrganiserEvents from 'containers/OrganiserEvents';
import messages from './messages';
import './styles.scss';

const propTypes = {
  organiserCalendarToken: PropTypes.string,
  defaultViewMode: PropTypes.string,
};

const defaultProps = {
  organiserCalendarToken: null,
  defaultViewMode: null,
};

const STATES = {
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
};

const defaultErrorMsg = (
  <div
    style={{
      textAlign: 'center',
      padding: '160px 8px',
    }}
  >
    <FormattedMessage {...messages.commonErrorMessage} />
  </div>
);

const calendarDeactivatedMsg = (
  <div
    style={{
      textAlign: 'center',
      padding: '160px 8px',
    }}
  >
    <FormattedMessage {...messages.calendarIsDeactivated} />
  </div>
);

export class OrganiserCalendarPage extends React.PureComponent {
  constructor(props) {
    super(props);

    const { organiserCalendarToken } = props;
    const initialState = props.initialState || {};
    let status = STATES.LOADING;
    let errorMsg = defaultErrorMsg;
    let organiserId = null;

    if (_.isEmpty(organiserCalendarToken)) {
      status = STATES.ERROR;
    } else if (initialState.organiserId) {
      if (initialState.calendarEnabled) {
        status = STATES.SUCCESS;
        organiserId = initialState.organiserId;
      } else {
        errorMsg = calendarDeactivatedMsg;
      }
    }

    this.state = {
      organiserId,
      status,
      errorMsg,
    };
  }

  UNSAFE_componentWillMount() {
    const organiserCalendarToken = this.props.organiserCalendarToken;

    if (this.state.status !== STATES.LOADING) return;

    if (_.isEmpty(organiserCalendarToken)) {
      this.setState({
        status: STATES.ERROR,
      });
    } else {
      axios
        .get(
          `${EvtConfig.stage.apiRootUrl}/calendars/${organiserCalendarToken}`,
        )
        .then(({ status, data }) => {
          if (status >= 200 && status < 400 && _.has(data, 'organiser.id')) {
            if (_.get(data, 'enabled', false)) {
              this.setState({
                status: STATES.SUCCESS,
                organiserId: parseInt(_.get(data, 'organiser.id'), 10),
              });
            } else {
              this.setState({
                status: STATES.ERROR,
                errorMsg: calendarDeactivatedMsg,
              });
            }
          } else {
            this.setState({
              status: STATES.ERROR,
            });
          }
        })
        .catch(() => {
          this.setState({
            status: STATES.ERROR,
          });
        });
    }
  }

  render() {
    const { status, organiserId, errorMsg } = this.state;
    const defaultViewMode = this.props.defaultViewMode;
    let returnValue = null;

    if (status === STATES.LOADING) {
      returnValue = <ComponentLoading fullPage />;
    } else if (status === STATES.ERROR) {
      returnValue = errorMsg;
    } else {
      // TODO: refactor - `{...defaultViewMode && { defaultViewMode }}`
      returnValue = (
        <div styleName="container">
          <OrganiserEvents
            organiserId={organiserId}
            showNoEventsPlaceholder
            showPoweredBy
            calendarWithSubscribeControl
            ignoreStatus
            {...defaultViewMode && { defaultViewMode }}
            isEmbedded
          />
        </div>
      );
    }

    return returnValue;
  }
}

OrganiserCalendarPage.propTypes = propTypes;
OrganiserCalendarPage.defaultProps = defaultProps;

const defaultViewModeSelector = createSelector(
  (state, props) => _.get(props, 'location'),
  location => {
    const search = urlParse(_.get(location, 'search'), true);
    const viewMode = _.get(search, ['query', 'events-view'], undefined);
    return viewMode;
  },
);

const mapStateToProps = createStructuredSelector({
  defaultViewMode: defaultViewModeSelector,
});

export default connect(mapStateToProps)(OrganiserCalendarPage);
