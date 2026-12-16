/**
 * MonthView
 */

import PropTypes from 'prop-types';

import React from 'react';
import axios from 'axios';
import moment from 'moment';
import _ from 'lodash';

import EvtConfig from 'core/evt-config';
import Calendar from 'components/Calendar';
import PoweredBy from 'components/PoweredBy';
import getEventUrl from 'shared/getEventUrl';

import { STATUS } from '../constants';
import { buildRequestAndLoadInstances } from '../utils';

const propTypes = {
  onLoadEventsInstances: PropTypes.func.isRequired,

  organiserId: PropTypes.number,
  showPoweredBy: PropTypes.bool,
  entities: PropTypes.object,
  calendarSelectEventsOptions: PropTypes.array,
  ignoreStatus: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  organiserId: null,
  showPoweredBy: false,
  entities: {},
  calendarSelectEventsOptions: [],
  ignoreStatus: false,
  isEmbedded: false,
};

export class MonthView extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      eventsDetails: {},
      calendarSelectEventsValue: null,
    };
  }

  componentDidMount() {
    this.loadOrganiserEventsInstances();
  }

  loadOrganiserEventsInstances = filterValues => {
    const { organiserId, onLoadEventsInstances, ignoreStatus } = this.props;
    const finalFilterValues = {
      ...filterValues,
      dateTo: _.get(filterValues, 'dateTo', moment().endOf('month')),
    };

    return buildRequestAndLoadInstances({
      filterValues: finalFilterValues,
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

  loadOrganiserEventDetails = eventId => {
    const url = `${EvtConfig.stage.apiRootUrl}/events/${eventId}`;
    const params = {
      headers: { 'Content-Type': 'application/json' },
    };

    return axios.get(url, params).then(({ data, status }) => {
      const returnValue = status === 200 ? data : {};
      this.setState(prevState => ({
        eventsDetails: {
          ...prevState.eventsDetails,
          [returnValue.id]: returnValue,
        },
      }));

      return Promise.resolve(returnValue);
    });
  };

  handleSelectChange = option => {
    this.setState({
      calendarSelectEventsValue: _.isEmpty(option) ? null : option,
    });
  };

  render() {
    const {
      showPoweredBy,
      entities,
      calendarSelectEventsOptions,
      isEmbedded,
    } = this.props;

    const { calendarSelectEventsValue, eventsDetails } = this.state;
    const formats = _.flatMap(_.get(entities, 'formats', []));
    const tags = _.get(entities, 'tags', {});
    const ageCategories = _.get(entities, 'ageCategories', []);
    const languages = _.get(entities, 'languages', []);
    const schedulingType = _.get(entities, 'schedulingType', []);
    const tagsTree = _.get(entities, 'tagsTree', []);
    const holidayBreaks = _.get(entities, 'holidayBreaks', []);
    const dayParts = ['1', '2', '3'];
    const monthFooterElement = showPoweredBy ? <PoweredBy /> : null;

    return (
      <Calendar
        loadInstances={this.loadOrganiserEventsInstances}
        loadEventDetails={this.loadOrganiserEventDetails}
        selectEventsOptions={calendarSelectEventsOptions}
        onSelectChange={this.handleSelectChange}
        selectValue={calendarSelectEventsValue}
        availableFormats={formats}
        availableSchedulingTypes={schedulingType}
        availableDayParts={dayParts}
        availableLanguages={languages}
        availableAgeCategories={ageCategories}
        availableTags={tags}
        availableTagsTree={tagsTree}
        holidayBreaks={holidayBreaks}
        monthFooterElement={monthFooterElement}
        eventsDetails={eventsDetails}
        openEventInNewTab={!isEmbedded}
        isEmbedded={isEmbedded}
      />
    );
  }
}

MonthView.propTypes = propTypes;
MonthView.defaultProps = defaultProps;

export default MonthView;
