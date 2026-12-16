/**
 * WeekEvents
 */
/* eslint-disable no-underscore-dangle */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { reset } from 'redux-form';
import momentPropTypes from 'react-moment-proptypes';
import moment from 'moment';
import cx from 'classnames';
import _ from 'lodash';

import { EventSchedulingTypeEnum } from 'core/evt-enums';
import CalendarPlaceholder from 'components/CalendarPlaceholder';
import Filter from './Filter';
import Nav from './Nav';
import Row from './Row';
import messages from './messages';
import './styles.scss';

const propTypes = {
  loadInstances: PropTypes.func.isRequired,
  resetFilter: PropTypes.func.isRequired,
  noEventsMessage: PropTypes.object.isRequired,

  holidayBreaks: PropTypes.arrayOf(PropTypes.object),
  initialWeek: momentPropTypes.momentObj,
  monthFooterElement: PropTypes.node,
  organiserId: PropTypes.number,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  holidayBreaks: [],
  initialWeek: moment(),
  monthFooterElement: null,
  organiserId: null,
  isEmbedded: false,
};

class WeekEvents extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      currentWeek: this.props.initialWeek.startOf('isoWeek'),
      currentWeekDates: [],

      events: [],
      formValues: [],
      initialEvents: [],
      instancesIsLoading: false,
    };
  }

  componentDidMount() {
    this._mounted = true;
    this.props.resetFilter();
    this.handleChangeWeek(this.state.currentWeek);
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.organiserId !== this.props.organiserId) {
      this.props.resetFilter();
      this.handleChangeWeek(this.props.initialWeek.startOf('isoWeek'));
    }
  }

  componentWillUnmount() {
    this._mounted = false;
  }

  handleChangeWeek = dateString => {
    const weekDay = moment(dateString);
    let currentWeekDates = [];
    for (let index = 0; index < 7; index++) {
      currentWeekDates[index] = moment(weekDay);
      weekDay.add(1, 'days');
    }

    this.setState({
      currentWeek: moment(dateString),
      currentWeekDates,
    });

    this.loadInstances(null, moment(dateString)).then(data => {
      if (this._mounted) {
        this.setState({
          initialEvents: data,
        });
      }
    });
  };

  handleChangeFilter = formValues => {
    this.setState({
      formValues,
    });
  };

  handleUpdateEvents = () => {
    this.loadInstances();
  };

  loadInstances = (formValues, selectedWeek) => {
    const { currentWeek } = this.state;
    const { loadInstances } = this.props;
    const filterValues = formValues || this.state.formValues;
    const week = selectedWeek || moment(currentWeek);
    const params = {
      ...filterValues,
      dateFrom: week.startOf('isoWeek').toDate(),
      dateTo: week.endOf('isoWeek').toDate(),
    };

    this.setState({
      instancesIsLoading: true,
    });

    return loadInstances(params).then(({ data, status }) => {
      if (status === 200 && this._mounted) {
        this.setState({
          events: data,
          instancesIsLoading: false,
        });
        return data;
      }
    });
  };

  refContainer = container => {
    this.containerElement = container;
  };

  getContainerElement = () => this.containerElement;

  renderEventType = () => {
    const { events } = this.state;
    if (_.isEmpty(events)) return null;

    const existsRegularEvents = _.some(events, event => {
      const eventSchedulingType = EventSchedulingTypeEnum.enumValueOf(
        event.schedulingType,
      );
      return (
        eventSchedulingType === EventSchedulingTypeEnum.REGULAR ||
        eventSchedulingType === EventSchedulingTypeEnum.EXHIBITION
      );
    });

    const eventsTypeText = existsRegularEvents
      ? messages.regular
      : messages.standalone;

    return (
      <span>
        <FormattedMessage {...eventsTypeText} />
      </span>
    );
  };

  renderHeader = () => {
    const { currentWeek, currentWeekDates } = this.state;

    return (
      <div styleName="header">
        <div styleName="header__left">
          <div styleName="header__left__events-type">
            {this.renderEventType()}
          </div>
          <div>
            <Nav
              currentWeek={currentWeek}
              onChangeWeek={this.handleChangeWeek}
            />
          </div>
        </div>

        {currentWeekDates.map(weekDay => {
          const dayIsToday = moment().isSame(weekDay, 'day');
          const numberStyle = cx('day__number', {
            'day__number--circle': dayIsToday,
          });

          return (
            <div styleName="header__day" key={weekDay.format('DD-MM-YYYY')}>
              <div styleName="day__number">
                {moment.weekdaysMin(weekDay.weekday())}
              </div>
              <div styleName={numberStyle}>{weekDay.format('D')}</div>
            </div>
          );
        })}
      </div>
    );
  };

  renderMain = () => {
    const { holidayBreaks, noEventsMessage, isEmbedded } = this.props;
    const { events, currentWeekDates } = this.state;

    const regularEvents = _.filter(events, event => {
      const eventSchedulingType = EventSchedulingTypeEnum.enumValueOf(
        event.schedulingType,
      );
      return (
        eventSchedulingType === EventSchedulingTypeEnum.REGULAR ||
        eventSchedulingType === EventSchedulingTypeEnum.EXHIBITION
      );
    });
    const standaloneEvents = _.filter(events, event => {
      const eventSchedulingType = EventSchedulingTypeEnum.enumValueOf(
        event.schedulingType,
      );
      return eventSchedulingType === EventSchedulingTypeEnum.SPECIFIC_DATES;
    });

    const sortedRegularEvents = regularEvents.sort((a, b) => {
      const aSchedulingType = EventSchedulingTypeEnum.enumValueOf(
        a.schedulingType,
      );
      const bSchedulingType = EventSchedulingTypeEnum.enumValueOf(
        b.schedulingType,
      );

      if (
        aSchedulingType === EventSchedulingTypeEnum.REGULAR &&
        bSchedulingType === EventSchedulingTypeEnum.EXHIBITION
      )
        return 1;
      if (
        aSchedulingType === EventSchedulingTypeEnum.EXHIBITION &&
        bSchedulingType === EventSchedulingTypeEnum.REGULAR
      )
        return -1;

      return a.eventId > b.eventId ? 1 : -1;
    });
    const sortedStandaloneEvents = _.sortBy(standaloneEvents, 'eventId');

    const groupedRegularEvents = _.map(
      _.groupBy(sortedRegularEvents, 'eventId'),
    );
    const groupedStandaloneEvents = _.map(
      _.groupBy(sortedStandaloneEvents, 'eventId'),
    );

    const noRegularEvents = _.isEmpty(regularEvents);
    const noStandaloneEvents = _.isEmpty(standaloneEvents);
    const noEventsAtAll = noRegularEvents && noStandaloneEvents;

    return (
      <div>
        {!noRegularEvents && (
          <div>
            {groupedRegularEvents.map(event => (
              <Row
                key={event[0].eventId}
                event={event}
                currentWeekDates={currentWeekDates}
                holidayBreaks={holidayBreaks}
                isEmbedded={isEmbedded}
                containerElement={this.getContainerElement}
              />
            ))}
          </div>
        )}
        {noStandaloneEvents || noRegularEvents ? null : (
          <div styleName="standalone-header">
            <FormattedMessage {...messages.standalone} />
          </div>
        )}
        {!noStandaloneEvents && (
          <div>
            {groupedStandaloneEvents.map(event => (
              <Row
                key={event.eventInstanceId}
                event={event}
                currentWeekDates={currentWeekDates}
                holidayBreaks={holidayBreaks}
                isEmbedded={isEmbedded}
                containerElement={this.getContainerElement}
              />
            ))}
          </div>
        )}
        {noEventsAtAll && (
          <div styleName="no-events">
            <FormattedMessage {...noEventsMessage} />
          </div>
        )}
      </div>
    );
  };

  render() {
    const { initialEvents, instancesIsLoading } = this.state;
    const { monthFooterElement } = this.props;

    return instancesIsLoading ? (
      <CalendarPlaceholder type="week" />
    ) : (
      <div styleName="container" ref={this.refContainer}>
        <Filter
          onChange={this.handleChangeFilter}
          updateEvents={this.handleUpdateEvents}
          events={initialEvents}
        />

        <div styleName="main">
          {this.renderHeader()}
          {this.renderMain()}
          {monthFooterElement}
        </div>
      </div>
    );
  }
}

WeekEvents.propTypes = propTypes;
WeekEvents.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    resetFilter: () => dispatch(reset('weekFilter')),
  };
}

export default connect(null, mapDispatchToProps)(WeekEvents);
