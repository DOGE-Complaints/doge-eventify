/**
 * WeekView
 */

import PropTypes from 'prop-types';

import React from 'react';
import _ from 'lodash';

import WeekEvents from 'components/WeekEvents';
import PoweredBy from 'components/PoweredBy';
import { STATUS } from '../constants';
import { buildRequestAndLoadInstances } from '../utils';
import messages from '../messages';

const propTypes = {
  onLoadEventsInstances: PropTypes.func.isRequired,

  organiserId: PropTypes.number,
  showPoweredBy: PropTypes.bool,
  entities: PropTypes.object,
  ignoreStatus: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  organiserId: null,
  showPoweredBy: false,
  entities: {},
  ignoreStatus: false,
  isEmbedded: false,
};

export class WeekView extends React.PureComponent {
  loadOrganiserEventsInstances = filterValues => {
    const { organiserId, onLoadEventsInstances, ignoreStatus } = this.props;

    return buildRequestAndLoadInstances({
      filterValues,
      organiserId,
      ignoreStatus,
    })
      .then(resp => {
        const isEmpty = _.isEmpty(resp.data);
        onLoadEventsInstances(STATUS.SUCCESS, isEmpty);

        return Promise.resolve(resp);
      })
      .catch(() => {
        onLoadEventsInstances(STATUS.ERROR);
      });
  };

  render() {
    const { showPoweredBy, entities, organiserId, isEmbedded } = this.props;
    const holidayBreaks = _.get(entities, 'holidayBreaks', []);
    const monthFooterElement = showPoweredBy ? <PoweredBy /> : null;

    return (
      <WeekEvents
        organiserId={organiserId}
        loadInstances={this.loadOrganiserEventsInstances}
        holidayBreaks={holidayBreaks}
        monthFooterElement={monthFooterElement}
        noEventsMessage={messages.noEventsAtTheMoment}
        isEmbedded={isEmbedded}
      />
    );
  }
}

WeekView.propTypes = propTypes;
WeekView.defaultProps = defaultProps;

export default WeekView;
