/**
 * Calendar
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import momentPropTypes from 'react-moment-proptypes';
import moment from 'moment';
import _ from 'lodash';

import { MediaQuery } from 'core/responsive';
import { PricePerEnum, AgeCategoryEnum } from 'core/evt-enums';
import { words, phrases } from 'commonMessages';
import Spinner from 'core/components/Spinner';
import CalendarPlaceholder from 'components/CalendarPlaceholder';
import Translate from 'containers/Translate';
import Select from 'components/Select';
import Icon from 'components/Icon';
import FormattedPrice from 'components/FormattedPrice';
import Filter from './Filter';
import Nav from './Nav';
import DropDown from './DropDown';
import Month from './Month';
import MobileMonth from './MobileMonth';
import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  loadInstances: PropTypes.func.isRequired,
  loadEventDetails: PropTypes.func.isRequired,
  onSelectChange: PropTypes.func.isRequired,

  holidayBreaks: PropTypes.arrayOf(PropTypes.object),
  selectValue: PropTypes.object,
  selectEventsOptions: PropTypes.array,
  initialMonth: momentPropTypes.momentObj,
  availableFormats: PropTypes.arrayOf(PropTypes.object),
  availableSchedulingTypes: PropTypes.arrayOf(PropTypes.string),
  availableDayParts: PropTypes.arrayOf(PropTypes.string),
  availableLanguages: PropTypes.arrayOf(PropTypes.string),
  availableAgeCategories: PropTypes.arrayOf(PropTypes.string),
  availableTags: PropTypes.object,
  availableTagsTree: PropTypes.arrayOf(PropTypes.object),
  monthFooterElement: PropTypes.node,
  eventsDetails: PropTypes.object,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  holidayBreaks: [],
  selectValue: null,
  initialMonth: moment(),
  selectEventsOptions: [],
  availableFormats: [],
  availableSchedulingTypes: [],
  availableDayParts: [],
  availableLanguages: [],
  availableAgeCategories: [],
  availableTags: {},
  availableTagsTree: [],
  monthFooterElement: null,
  eventsDetails: null,
  isEmbedded: false,
};

const availableColors = ['green', 'purple', 'orange', 'blue', 'pink'];
const getFormatColorMap = formats => {
  const formatIds = _.map(formats, 'id');
  let multiplicatedAvailableColors = availableColors;
  while (multiplicatedAvailableColors.length < formatIds.length) {
    multiplicatedAvailableColors = _.concat(
      multiplicatedAvailableColors,
      availableColors,
    );
  }
  return _.zipObject(formatIds, multiplicatedAvailableColors);
};
const eventPricesSelector = event => {
  const priceGroups = _.get(event, 'priceGroups') || [];
  return _.flatMap(priceGroups, 'prices');
};

class Calendar extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      currentMonth: this.props.initialMonth.startOf('month'),
      showTagsModal: false,
      events: {},
      formValues: this.getFilterInitialValues(),
      eventsDetails: this.props.eventsDetails || {},
      filterNotChanged: true,
      initialEvents: {},
      instancesIsLoading: false,
    };
  }

  componentDidMount() {
    const filterInitialValues = this.getFilterInitialValues();
    this.loadInstances(filterInitialValues).then(data => {
      this.setState({
        initialEvents: _.groupBy(data, 'date'),
      });
    });
  }

  getFilterInitialValues() {
    const {
      availableFormats,
      availableSchedulingTypes,
      availableLanguages,
      availableAgeCategories,
      availableTags,
      availableDayParts,
    } = this.props;
    const allTagsIds = availableTags
      ? Object.keys(availableTags).map(id => parseInt(id, 10))
      : [];
    const allFormatsIds = availableFormats
      ? availableFormats.map(format => parseInt(format.id, 10))
      : [];
    const returnValue = {
      formatId: allFormatsIds || [],
      schedulingType: availableSchedulingTypes || [],
      dayPart: availableDayParts || [],
      languages: availableLanguages || [],
      ageCategories: availableAgeCategories || [],
      tags: allTagsIds || [],
      locationId: [],
    };

    return _.mapValues(returnValue, v => v.sort());
  }

  handleChangeMonth = dateString => {
    const { selectValue } = this.props;
    const nextMonth = moment(dateString).startOf('month');

    this.setState({
      currentMonth: nextMonth,
    });

    const params = _.has(selectValue, 'value')
      ? { eventId: selectValue.value }
      : null;

    this.loadInstances(params, moment(dateString)).then(data => {
      if (this.state.filterNotChanged) {
        this.setState({
          initialEvents: _.groupBy(data, 'date'),
        });
      }
    });
  };

  handleChangeFilter = formValues => {
    const sortedFormValues = _.mapValues(formValues, v => v.sort());
    const filterNotChanged = _.isEqual(
      sortedFormValues,
      this.getFilterInitialValues(),
    );

    this.setState({
      formValues: sortedFormValues,
      filterNotChanged,
    });
    this.loadInstances(formValues);
  };

  handleChangeSelect = option => {
    const { onSelectChange, loadEventDetails } = this.props;
    if (!_.isEmpty(option)) {
      loadEventDetails(option.value).then(resp => {
        this.setState({
          eventsDetails: {
            ...this.state.eventsDetails,
            [resp.id]: resp,
          },
        });
      });

      this.loadInstances({
        eventId: option.value,
      });
    } else {
      this.loadInstances(_.omit(this.state.formValues, ['locationId']));
    }
    onSelectChange(option);
  };

  handleMobileMonthChange = date => {
    this.handleChangeMonth(date.toString());
  };

  handleHolidayBreakDateClick = e => {
    e.preventDefault();

    this.handleChangeMonth(e.target.value);
  };

  clearEventsSelect = () => {
    this.props.onSelectChange(null);
  };

  loadInstances = (formValues, selectedMonth) => {
    const { currentMonth } = this.state;
    const { loadInstances } = this.props;
    const filterValues = formValues || this.state.formValues;
    const month = selectedMonth || currentMonth;
    const params = {
      ...filterValues,
      dateFrom: month.startOf('month').toDate(),
      dateTo: month.endOf('month').toDate(),
    };

    this.setState({
      instancesIsLoading: true,
    });

    return loadInstances(params).then(({ data, status }) => {
      if (status === 200) {
        this.setState({
          events: _.groupBy(data, 'date'),
          instancesIsLoading: false,
        });
        return data;
      }
    });
  };

  isDayDisabled = day => {
    const { selectValue, selectEventsOptions } = this.props;
    const holidayBreaks = selectValue
      ? _.get(selectValue, 'holidayBreaks') || []
      : this.props.holidayBreaks;
    const method =
      selectValue || _.size(selectEventsOptions) === 1 ? _.some : _.every;
    return (
      !_.isEmpty(holidayBreaks) &&
      method(holidayBreaks, ({ fromDate, toDate }) =>
        day.isBetween(fromDate, toDate, 'YYYY-MM-DD', '[]'),
      )
    );
  };

  isOnlyOneEvent = () => {
    const flattenedEvents = _.flatMap(this.state.initialEvents);
    if (!_.isEmpty(flattenedEvents)) {
      const firstEventId = flattenedEvents[0].eventId;
      return !flattenedEvents.some(event => firstEventId !== event.eventId);
    }
    return null;
  };

  refContainer = container => {
    this.containerElement = container;
  };

  getContainerElement = () => this.containerElement;

  renderMonth = isMobile => {
    const { availableFormats, selectValue, isEmbedded } = this.props;
    const { currentMonth, events, eventsDetails } = this.state;
    const event = _.get(eventsDetails, _.get(selectValue, 'value'), null);
    const formatColorMap = getFormatColorMap(availableFormats);
    const props = {
      isDayDisabled: this.isDayDisabled,
      current: currentMonth,
      formatColorMap,
      events,
      event,
      isEmbedded,
      containerElement: this.getContainerElement,
    };

    return isMobile ? (
      <MobileMonth {...props} onMonthChange={this.handleMobileMonthChange} />
    ) : (
      <Month {...props} />
    );
  };

  renderEventDetails = () => {
    const { selectValue } = this.props;
    const { eventsDetails } = this.state;
    const event = _.get(eventsDetails, _.get(selectValue, 'value'), null);

    if (_.isNil(event)) {
      return <Spinner theme="basic" />;
    }

    const format = _.get(event, 'format');
    const prices = eventPricesSelector(event);
    const ageCategories = _.get(event, 'ageCategories');
    const tags = _.get(event, 'tags', []);
    const languages = _.get(event, 'languages');
    const locations = _.get(event, 'locations');
    const multipleLocations = _.size(locations) > 1;

    return (
      <div>
        <div styleName="details-format">
          <Translate value={format.title} />
        </div>

        {_.isArray(locations) &&
          !multipleLocations && (
            <div styleName="details-address">
              {locations.map(loc => (
                <div styleName="details-address__item" key={loc.id}>
                  {_.isObject(loc.place) && (
                    <b>
                      <Translate value={loc.place.title} />
                      <br />
                    </b>
                  )}
                  <span>{loc.address.address}</span>
                </div>
              ))}
            </div>
          )}

        {!_.isEmpty(prices) && (
          <div>
            {prices.map(({ id, amount, currencyIso, per, priceCategory }) => (
              <div key={id} styleName="details-price">
                <Icon
                  name="ticket"
                  fontSize="16px"
                  containerClassName={styles['details-price__icon']}
                  color="purple"
                />
                {_.isObject(priceCategory) && (
                  <span>
                    <Translate value={_.get(priceCategory, 'title')} />
                    <span>: </span>
                  </span>
                )}
                <FormattedPrice currencyCode={currencyIso} value={amount} />

                <span styleName="details-price__per">
                  <span> /</span>
                  <FormattedMessage {...PricePerEnum.of(per).translate} />
                </span>
              </div>
            ))}
          </div>
        )}

        <div styleName="details-age-categories">
          {ageCategories.map(categoryName => {
            const enumValue = AgeCategoryEnum.of(categoryName);
            return (
              <span key={categoryName} styleName="details-age-categories__item">
                <FormattedMessage {...enumValue.translate} />
              </span>
            );
          })}
        </div>

        <div styleName="details-tags">
          {tags.map(tag => (
            <span key={tag.id} styleName="details-tags__item">
              #<Translate value={tag.title} />
            </span>
          ))}
        </div>

        {_.isArray(languages) && (
          <div styleName="details-languages">
            {languages.map((lang, index) => (
              <span key={lang} styleName="details-languages__item">
                {index > 0 && <span>,&nbsp;</span>}
                {lang}
              </span>
            ))}
          </div>
        )}

        {multipleLocations && (
          <div styleName="locations-filter">
            <div styleName="locations-filter__title">
              <FormattedMessage {...words.locations} />
            </div>
            <Filter
              key="locationsFilter"
              locations={locations}
              initialValues={{
                locationId: locations.map(({ id }) => _.toString(id)),
              }}
              onChange={this.handleChangeFilter}
              locationsOnly
            />
          </div>
        )}
      </div>
    );
  };

  renderFilter = () => {
    if (this.isOnlyOneEvent()) return null;

    const {
      availableFormats,
      availableSchedulingTypes,
      availableLanguages,
      availableAgeCategories,
      availableTags,
      availableTagsTree,
      availableDayParts,
    } = this.props;
    const filterInitialValues = this.getFilterInitialValues();
    const formatColorMap = getFormatColorMap(availableFormats);

    return (
      <Filter
        initialValues={filterInitialValues}
        availableFormats={availableFormats}
        availableSchedulingTypes={availableSchedulingTypes}
        availableDayParts={availableDayParts}
        availableLanguages={availableLanguages}
        availableAgeCategories={availableAgeCategories}
        availableTags={availableTags}
        availableTagsTree={availableTagsTree}
        formatColorMap={formatColorMap}
        onChange={this.handleChangeFilter}
        events={this.state.initialEvents}
      />
    );
  };

  renderHolidayBreaks = () => {
    const { selectValue, selectEventsOptions } = this.props;
    const holidayBreaks = selectValue
      ? _.get(selectValue, 'holidayBreaks') || []
      : this.props.holidayBreaks;

    // TODO: refactor this
    const holidayBreaksEventsTitles = {};
    if (!selectValue) {
      selectEventsOptions.forEach(event => {
        const eventHolidayBreaks = _.map(_.get(event, 'holidayBreaks')) || [];
        if (eventHolidayBreaks.length !== holidayBreaks.length) {
          eventHolidayBreaks.forEach(({ id }) => {
            if (!_.isArray(holidayBreaksEventsTitles[id])) {
              holidayBreaksEventsTitles[id] = [];
            }

            holidayBreaksEventsTitles[id].push(event.title);
          });
        }
      });
    }
    const now = moment();
    const sortedHolidayBreaks = _.isEmpty(holidayBreaks)
      ? []
      : _.orderBy(holidayBreaks, 'fromDate');

    return _.isEmpty(sortedHolidayBreaks) ? null : (
      <div styleName="holiday-breaks">
        <div styleName="holiday-breaks__heading">
          <FormattedMessage {...words.holidays} />
        </div>

        {sortedHolidayBreaks.map(({ id, title, fromDate, toDate }) => {
          const from = moment(fromDate, 'YYYY-MM-DD');
          const to = moment(toDate, 'YYYY-MM-DD');
          if (to.isSameOrAfter(now)) {
            return (
              <div key={id} styleName="holiday-breaks__item">
                <Translate value={title} />

                <div>
                  <button
                    type="button"
                    styleName="holiday-breaks__item__date"
                    value={from.toString()}
                    onClick={this.handleHolidayBreakDateClick}
                  >
                    {from.format('DD/MM/YYYY')}
                  </button>
                  <span> — </span>
                  <button
                    type="button"
                    styleName="holiday-breaks__item__date"
                    value={to.toString()}
                    onClick={this.handleHolidayBreakDateClick}
                  >
                    {to.format('DD/MM/YYYY')}
                  </button>

                  {!_.isEmpty(_.get(holidayBreaksEventsTitles, id)) && (
                    <span>
                      {holidayBreaksEventsTitles[id].map((v, i) => (
                        /* eslint-disable react/no-array-index-key */
                        <span key={i}>
                          {i === 0 ? ' ' : ', '}
                          <Translate value={v} />
                        </span>
                        /* eslint-enable react/no-array-index-key */
                      ))}
                    </span>
                  )}
                </div>
              </div>
            );
          }
          return null;
        })}
      </div>
    );
  };

  render() {
    const { currentMonth, instancesIsLoading } = this.state;
    const { selectEventsOptions, selectValue, monthFooterElement } = this.props;

    return instancesIsLoading ? (
      <CalendarPlaceholder type="month" />
    ) : (
      <div styleName="container" ref={this.refContainer}>
        <div styleName="select-wrap">
          <p>
            <FormattedMessage {...messages.selectLabel} />
          </p>

          <div styleName="select">
            <Select
              name="calEventsSelect"
              placeholder={<FormattedMessage {...messages.selectPlaceholder} />}
              options={selectEventsOptions}
              onChange={this.handleChangeSelect}
              value={selectValue}
              clearable
            />
          </div>

          {this.renderHolidayBreaks()}
        </div>

        <div styleName="calendar-wrap">
          <div styleName="calendar-header">
            <div styleName="calendar-header__left">
              {!_.isNil(selectValue) && (
                <button
                  type="button"
                  onClick={this.clearEventsSelect}
                  styleName="goto-events-btn"
                >
                  <span styleName="goto-events-btn__arrow">←</span>
                  <FormattedMessage {...phrases.allEvents} />
                </button>
              )}
            </div>

            <div styleName="calendar-header__center">
              <Nav
                currentMonth={currentMonth}
                onClickMonth={this.handleChangeMonth}
              />
            </div>

            <div styleName="calendar-header__right">
              <DropDown
                currentMonth={currentMonth}
                onClickMonth={this.handleChangeMonth}
              />
            </div>
          </div>

          <div styleName="calendar-main">
            <div styleName="calendar-main__sidebar">
              {selectValue ? this.renderEventDetails() : this.renderFilter()}
            </div>

            <div styleName="calendar-main__month">
              <MediaQuery maxWidth={767}>{this.renderMonth}</MediaQuery>

              {monthFooterElement}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

Calendar.propTypes = propTypes;
Calendar.defaultProps = defaultProps;

export default Calendar;
