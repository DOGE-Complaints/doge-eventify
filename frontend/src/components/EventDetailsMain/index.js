/**
 * EventDetailsMain
 */

import PropTypes from 'prop-types';

import React from 'react';
import moment from 'moment';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  injectIntl,
  intlShape,
} from 'react-intl';
import Linkifier from 'react-linkifier';
import cx from 'classnames';
import _ from 'lodash';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Element as ReactScrollElement } from 'react-scroll';
import { compose } from 'recompose';

import { MediaQuery } from 'core/responsive';
import {
  makeSelectIsAuthenticated,
  makeSelectUserOrganisers,
} from 'services/api/selectors';
import EditEventButton from 'components/EditEventButton';
import Link from 'containers/Link';
import { withViewport } from 'core/responsive';
import Icon from 'components/Icon';
import Translate from 'containers/Translate';
import EventStarRating from 'containers/EventStarRating';
import GoogleMap from 'components/GoogleMap';
import SimpleTooltip from 'components/SimpleTooltip';
import Gallery from 'components/Gallery';
import EventDetailsSidebar from 'components/EventDetailsSidebar';
import { ExportToCalendarButton } from 'components/ExportToCalendar';
import { DatePicker } from 'components/DatePicker';
import {
  AgeCategoryEnum,
  EventSchedulingTypeEnum,
  AdultPresenceEnum,
} from 'core/evt-enums';
import AnchorMenu from 'components/AnchorMenu';
import { actionsMessages, words, dateTime, phrases } from 'commonMessages';
import langs from 'constants/langs';
import timeRangeByStartAndDuration from 'utils/timeRangeByStartAndDuration';
import MapMarker from './MapMarker';
import styles from './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  event: PropTypes.object.isRequired,
  currentInstance: PropTypes.object.isRequired,
  viewport: PropTypes.object.isRequired,
  onSaveEvent: PropTypes.func.isRequired,
  onShareEvent: PropTypes.func.isRequired,

  prices: PropTypes.array,
  date: PropTypes.string,
  contacts: PropTypes.arrayOf(PropTypes.object),
  urls: PropTypes.array,
  media: PropTypes.arrayOf(PropTypes.object),
  tags: PropTypes.array,
  showEditEvent: PropTypes.bool,
  isPreview: PropTypes.bool,
  isEmbedded: PropTypes.bool,
};

const defaultProps = {
  prices: [],
  date: null,
  contacts: [],
  urls: [],
  media: [],
  tags: [],
  showEditEvent: false,
  isPreview: false,
  isEmbedded: false,
};

const formatEventPeriodDate = ({ dateFrom, dateTo }) => {
  const momentDateFrom = moment(dateFrom, 'YYYY-MM-DD');
  const momentDateTo = moment(dateTo, 'YYYY-MM-DD');
  if (momentDateFrom.isValid() && momentDateTo.isValid()) {
    return `${momentDateFrom.format('D MMM YYYY')} — ${momentDateTo.format(
      'D MMM YYYY',
    )}`;
  } else if (momentDateFrom.isValid()) {
    return `from ${momentDateFrom.format('D MMM YYYY')}`;
  } else if (momentDateTo.isValid()) {
    return `till ${momentDateTo.format('D MMM YYYY')}`;
  }
  return '';
};

const findInstanceByDay = (instances, day, { dateFrom, dateTo }) => {
  const parsedDateFrom = moment(dateFrom, 'YYYY-MM-DD');
  const parsedDateTo = moment(dateTo, 'YYYY-MM-DD');
  return instances.find(({ date, weekDay, weekNumber }) => {
    if (date) {
      return _.every([
        moment(date, 'YYYY-MM-DD').isSame(day, 'day'),
        moment(date, 'YYYY-MM-DD').isSame(day, 'month'),
        moment(date, 'YYYY-MM-DD').isSame(day, 'year'),
      ]);
    } else if (weekDay) {
      const parsedDay = moment(day);
      const dayWeekDay = parsedDay.isoWeekday();
      const dayWeekNumber = Math.ceil(parsedDay.date() / 7);
      return _.every([
        _.eq(weekDay, dayWeekDay),
        !_.isNumber(weekNumber) || _.eq(weekNumber, dayWeekNumber),
        dateFrom ? parsedDay.isAfter(parsedDateFrom) : true,
        dateTo ? parsedDay.isBefore(parsedDateTo) : true,
      ]);
    }
    return false;
  });
};

class EventDetailsMain extends React.PureComponent {
  renderOrganiserProfileBtn = () => {
    const organiserId = _.get(this.props.event, ['organiser', 'id']);
    const organiserAlias = _.get(this.props.event, ['organiser', 'alias']);
    const url = organiserAlias
      ? `/${organiserAlias}`
      : `/organiser/${organiserId}`;
    return (
      <Link to={url} styleName="organiser-profile-btn">
        <FormattedMessage {...actionsMessages.viewOrganiserProfile} />
      </Link>
    );
  };

  renderShareButton() {
    const {
      onShareEvent,
      event,
      currentInstance,
      date,
      showEditEvent,
      isPreview,
    } = this.props;
    const address = _.find(event.locations, { id: currentInstance.locationId });
    const eventToCalendar = {
      title: event.title,
      eventId: event.id,
      eventInstanceId: currentInstance.id,
      address,
      date,
      startsAt: currentInstance.startsAt,
      duration: currentInstance.duration,
      description: event.description,
    };

    const shareButtonStyleName = cx('share_button', {
      'share_button--disabled': isPreview,
    });

    return (
      <div styleName="share">
        {isPreview || (
          <EditEventButton
            eventId={event.id}
            organiserId={event.organiserId}
            styleName="edit-event-link"
          />
        )}
        {!showEditEvent && (
          <ExportToCalendarButton
            styleName="share_button"
            event={eventToCalendar}
          >
            <Icon
              source="fa"
              name={['far', 'calendar-plus']}
              color="green"
              containerClassName={styles.share_icon_container}
              className={styles.share_icon}
            />
            <div styleName="hide-mobile">
              <FormattedMessage {...actionsMessages.addText} />
            </div>
          </ExportToCalendarButton>
        )}

        <button
          type="button"
          styleName={shareButtonStyleName}
          onClick={onShareEvent}
          disabled={isPreview}
        >
          <Icon
            name="share"
            color="green"
            containerClassName={styles.share_icon_container}
            className={`${styles.share_icon} ${styles.icon_share}`}
          />
          <div styleName="hide-mobile">
            <FormattedMessage {...actionsMessages.share} />
          </div>
        </button>
      </div>
    );
  }

  renderNav() {
    const { viewport: { isMobile }, isPreview } = this.props;
    const sections = [
      {
        name: 'what',
        titleIntl: words.what,
        linkProps: { offset: -70 },
      },
      {
        name: 'when',
        titleIntl: words.when,
      },
      {
        name: 'where',
        titleIntl: words.where,
      },
    ];
    return (
      <AnchorMenu
        container={this}
        sections={sections}
        wrapperMargin="-12px 0 12px"
        extraRight={isMobile || this.renderShareButton()}
        disabled={isPreview}
      />
    );
  }

  renderFormatAndRating() {
    const { event, viewport: { isMobile }, isPreview } = this.props;
    const { format, rating, votesCount, vote } = event;
    const userVote = _.get(vote, 'vote');

    return (
      <div styleName="rating_container">
        <div styleName="format-and-buttons">
          {format && (
            <div styleName="format">
              <Translate value={format.title} />
            </div>
          )}
          {isMobile && this.renderShareButton()}
        </div>
        <div styleName="rating_group">
          <EventStarRating
            eventId={event.id}
            rating={rating}
            votesCount={votesCount}
            userVote={userVote}
            disabled={isPreview}
          />
        </div>
      </div>
    );
  }

  renderAdultPresence() {
    const { adultPresence } = this.props.event;

    if (!adultPresence) return null;

    const adultPresenceEnum = AdultPresenceEnum.of(adultPresence);

    return (
      <div styleName="audience-info_element">
        <span styleName="audience-info_element_title">
          <FormattedMessage {...words.adults} />
        </span>
        <span styleName="audience-info_element_content">
          <FormattedMessage {...adultPresenceEnum.translate} />
        </span>
      </div>
    );
  }

  renderAgeRestrictions() {
    const { intl: { formatMessage } } = this.props;
    const { ageFrom, ageTo } = this.props.event;
    const yearsMsg = formatMessage(words.years).toLowerCase();
    if (ageFrom && ageTo) {
      const ageRange = `${ageFrom}-${ageTo}`;
      return (
        <div styleName="audience-info_element">
          <div styleName="age-restrictions">
            <MediaQuery minWidth={768}>
              {isTablet =>
                isTablet ? (
                  <FormattedHTMLMessage
                    {...phrases.ageRestrictionsWithValue}
                    values={{
                      value: ageRange,
                    }}
                  />
                ) : (
                  <FormattedHTMLMessage
                    {...phrases.ageRestrictionsShortWithValue}
                    values={{
                      value: ageRange,
                    }}
                  />
                )
              }
            </MediaQuery>
          </div>
        </div>
      );
    } else if (ageFrom && !ageTo) {
      const content = `${ageFrom} ${yearsMsg}`;
      return (
        <div styleName="audience-info_element">
          <span styleName="audience-info_element_title">
            <FormattedMessage {...phrases.minAge} />
          </span>
          <span styleName="audience-info_element_content">{content}</span>
        </div>
      );
    } else if (!ageFrom && ageTo) {
      const content = `${ageTo} ${yearsMsg}`;
      return (
        <div styleName="audience-info_element">
          <span styleName="audience-info_element_title">
            <FormattedMessage {...phrases.maxAge} />
          </span>
          <span styleName="audience-info_element_content">{content}</span>
        </div>
      );
    }

    return null;
  }

  renderAgeCategories() {
    const { ageCategories } = this.props.event;

    if (_.isEmpty(ageCategories)) return null;

    const groupedAgeCategories = _.groupBy(
      ageCategories,
      c => AgeCategoryEnum.enumValueOf(c).group,
    );

    return Object.keys(groupedAgeCategories).map(group => {
      const groupElements = groupedAgeCategories[group];
      return (
        <div styleName="audience-info_element" key={group}>
          <Icon
            name={_.lowerCase(group)}
            color="green"
            containerClassName={styles['audience-info_element_icon']}
            className={styles['audience-icon']}
          />
          <span styleName="audience-info_element_content">
            {groupElements.map(category => (
              <span
                key={category}
                styleName="audience-info_element_content_item"
              >
                <FormattedMessage {...AgeCategoryEnum.of(category).translate} />
              </span>
            ))}
          </span>
        </div>
      );
    });
  }

  renderAudienceInfo() {
    const { languages } = this.props.event;
    return (
      <div styleName="audience-info">
        {this.renderAgeCategories()}

        {this.renderAgeRestrictions()}

        {this.renderAdultPresence()}

        {!_.isEmpty(languages) && (
          <div styleName="audience-info_element">
            <Icon
              name="message"
              color="green"
              containerClassName={styles['audience-info_element_icon']}
              className={styles['languages-icon']}
            />
            <span styleName="audience-info_element_content">
              {languages.map(lang => (
                <span key={lang} styleName="lang">
                  <span styleName="lang__name">
                    {langs.findBy('code', lang).name}
                  </span>
                  <span styleName="lang__code">
                    {_.capitalize(langs.findBy('code', lang).code)}
                  </span>
                </span>
              ))}
            </span>
          </div>
        )}
      </div>
    );
  }

  renderTags() {
    const { tags } = this.props;

    return (
      <div styleName="tags">
        {tags.map(({ id, title }) => (
          <span styleName="tags__item" key={id}>
            #<Translate value={title} />
          </span>
        ))}
      </div>
    );
  }

  renderSpecificDatesWhen() {
    const { event, date, viewport: { isMobile } } = this.props;
    const { instance, instances, dateFrom, dateTo, locations } = event;
    let selectedDate = moment(date, 'YYYY-MM-DD');
    if (!selectedDate.isValid()) {
      const nearestInstance = _.find(instances, ['id', instance.id]);
      const nearestInstanceDate = _.get(nearestInstance, 'date');
      selectedDate = moment(nearestInstanceDate, 'YYYY-MM-DD');
    }
    const hasSingleInstance = instances.length === 1;
    const showEventPeriod =
      !hasSingleInstance && (!_.isEmpty(dateFrom) || !_.isEmpty(dateTo));
    const numberOfMonths = isMobile ? 1 : 2;
    const initialMonth = selectedDate.isValid()
      ? selectedDate.toDate()
      : moment().toDate();
    return (
      <div>
        {showEventPeriod && (
          <div styleName="date">
            <span>
              <FormattedMessage {...dateTime.eventPeriod} />:{' '}
            </span>
            {formatEventPeriodDate({ dateFrom, dateTo })}
          </div>
        )}

        <div styleName="date">
          {instances.map(instance => {
            const parsedDate = moment(instance.date, 'YYYY-MM-DD');
            return (
              <span key={instance.id}>
                {parsedDate.format('D MMM')},{' '}
                {timeRangeByStartAndDuration(
                  instance.startsAt,
                  instance.duration,
                )}
                {'; '}
              </span>
            );
          })}
        </div>

        <div styleName="calendar">
          <DatePicker
            initialMonth={initialMonth}
            selectedDays={day =>
              _.isObject(
                findInstanceByDay(instances, day, { dateFrom, dateTo }),
              )
            }
            renderDay={day => {
              const inst = findInstanceByDay(instances, day, {
                dateFrom,
                dateTo,
              });
              let time;
              let instAddress;
              if (inst) {
                instAddress = _.get(
                  _.find(locations, ['id', _.get(inst, 'locationId')]),
                  ['address', 'address'],
                );
                time = timeRangeByStartAndDuration(
                  inst.startsAt,
                  inst.duration,
                );
              }
              const tooltipHtml = `<p><b>${moment(day).format('D MMMM YYYY')} ${
                time
              }</b></p><p>${instAddress}</p>`;
              return inst ? (
                <div styleName="calendar-day" data-tip={tooltipHtml}>
                  {day.getDate()}
                </div>
              ) : (
                day.getDate()
              );
            }}
            enableOutsideDays={false}
            numberOfMonths={numberOfMonths}
            onDayClick={() => {}}
          />
          {!isMobile && <SimpleTooltip type="light" border html scrollHide />}
        </div>
      </div>
    );
  }

  renderExhibitionLocationSchedule = locationInstances => {
    const instancesByWeekday = _.groupBy(locationInstances, 'weekDay');
    const weekDays = _.keys(instancesByWeekday)
      .map(_.toNumber)
      .sort();
    return (
      <div styleName="regular-schedule">
        <div styleName="location-schedule__title">
          <FormattedMessage {...words.schedule} />
        </div>

        {weekDays.map(weekDay => {
          const instances = _.get(instancesByWeekday, weekDay);
          const orderedInstances = _.orderBy(instances, 'startsAt');
          const timeRanges = _.map(orderedInstances, instance => {
            const startsAt = _.get(instance, 'startsAt');
            const duration = _.get(instance, 'duration');

            return timeRangeByStartAndDuration(startsAt, duration);
          }).join(', ');

          return (
            <div key={weekDay} styleName="regular-schedule__row">
              <div styleName="regular-schedule__row__weekday">
                {moment.weekdays(weekDay)}
              </div>
              <div styleName="regular-schedule__row__time">{timeRanges}</div>
            </div>
          );
        })}
      </div>
    );
  };

  renderRegularLocationSchedule = locationInstances => {
    const regularDatesInstances = _.filter(locationInstances, instance =>
      _.isNull(instance.date),
    );
    const instancesByWeekday = _.groupBy(regularDatesInstances, 'weekDay');
    const weekDays = _.keys(instancesByWeekday)
      .map(_.toNumber)
      .sort();
    return (
      <div styleName="regular-schedule-container">
        {_.isEmpty(regularDatesInstances) || (
          <div styleName="regular-schedule">
            <div styleName="location-schedule__title">
              <FormattedMessage {...words.schedule} />
            </div>

            {weekDays.map(weekDay => {
              const weekDayInstances = _.get(instancesByWeekday, weekDay);
              const instancesByWeekNumber = _.groupBy(
                weekDayInstances,
                'weekNumber',
              );
              const isAllWeekNumbers = _.size(instancesByWeekNumber) === 5;
              /* if is all weekNumbers all occurence equals -> render only first */
              const weekNumbers = isAllWeekNumbers
                ? [_.first(_.keys(instancesByWeekNumber))]
                : _.keys(instancesByWeekNumber)
                    .map(_.toNumber)
                    .sort();
              return weekNumbers.map(weekNumber => {
                const instances = _.get(instancesByWeekNumber, weekNumber);
                const orderedInstances = _.orderBy(instances, 'startsAt');
                const timeRanges = _.map(orderedInstances, instance => {
                  const startsAt = _.get(instance, 'startsAt');
                  const duration = _.get(instance, 'duration');
                  return timeRangeByStartAndDuration(startsAt, duration);
                }).join(', ');
                return (
                  <div
                    key={`${weekNumber}-${weekDay}`}
                    styleName="regular-schedule__row"
                  >
                    <div styleName="regular-schedule__row__weekday">
                      {moment.weekdays(weekDay)}
                      {!isAllWeekNumbers && (
                        <span styleName="regular-schedule__row__weekday__number">
                          (<FormattedMessage {...dateTime.week} /> {weekNumber})
                        </span>
                      )}
                    </div>
                    <div styleName="regular-schedule__row__time">
                      {timeRanges}
                    </div>
                  </div>
                );
              });
            })}
          </div>
        )}
        {this.renderSpecificDatesInRegular(locationInstances)}
      </div>
    );
  };

  renderSpecificDatesInRegular(locationInstances) {
    const specificDatesInstances = _.filter(
      locationInstances,
      instance => !_.isNull(instance.date),
    );

    if (_.isEmpty(specificDatesInstances)) return null;

    return (
      <div styleName="location-schedule">
        <div styleName="location-schedule__title">
          <FormattedMessage {...dateTime.additionalDates} />
        </div>
        {specificDatesInstances.map(instance => {
          const date = _.get(instance, 'date');
          const formattedDate = moment(date, 'YYYY-MM-DD').format('DD/MM/YYYY');
          const startsAt = _.get(instance, 'startsAt');
          const formattedStartsAt = moment(startsAt, 'HH:mm:ss').format(
            'HH:mm',
          );

          return (
            <div key={`${date}-${startsAt}`} styleName="regular-schedule">
              <div styleName="regular-schedule__row">
                <div styleName="regular-schedule__row__weekday">
                  {formattedDate}
                </div>
                <div styleName="regular-schedule__row__time">
                  {formattedStartsAt}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  renderRegularWhen() {
    const { event, holidayBreaks } = this.props;
    const { instances, locations, dateFrom, dateTo } = event;

    if (_.isEmpty(instances) || _.isEmpty(locations)) return null;

    const schedulingType = EventSchedulingTypeEnum.of(event.schedulingType);
    const isExhibition = schedulingType === EventSchedulingTypeEnum.EXHIBITION;
    const instancesByLocation = _.groupBy(instances, 'locationId');
    const moreThanOneLocation = locations.length > 1;
    const showHolidayBreaks = !_.isEmpty(holidayBreaks);
    const showPeriod = !_.isNull(dateFrom) || !_.isNull(dateTo);
    const showPeriodAndHolidays = showPeriod || showHolidayBreaks;

    return (
      <div>
        {showPeriodAndHolidays && (
          <div styleName="regular-schedule-container">
            {showPeriod && (
              <div styleName="schedule-section">
                <div styleName="location-schedule__title">
                  <FormattedMessage {...dateTime.period} />
                </div>

                <div styleName="schedule-section__item">
                  {dateFrom &&
                    moment(dateFrom, 'YYYY-MM-DD').format('DD/MM/YY')}
                  <span> - </span>
                  {dateTo && moment(dateTo, 'YYYY-MM-DD').format('DD/MM/YY')}
                </div>
              </div>
            )}
            {showHolidayBreaks && (
              <div styleName="schedule-section">
                <div styleName="location-schedule__title">
                  <FormattedMessage {...words.holidays} />
                </div>

                {holidayBreaks.map(({ id, title, fromDate, toDate }) => (
                  <div key={id} styleName="schedule-section__item">
                    <div>
                      {moment(fromDate, 'YYYY-MM-DD').format('DD/MM/YY')}
                      <span> - </span>
                      {moment(toDate, 'YYYY-MM-DD').format('DD/MM/YY')}
                      {_.isObject(title) && (
                        <span>
                          : <Translate value={title} />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {locations.map(location => {
          const { id } = location;
          const locationInstances = _.get(instancesByLocation, id);

          return (
            <div key={location.id} styleName="location-schedule">
              {moreThanOneLocation && (
                <div styleName="location-schedule__location">
                  {this.renderLocationLink(location)}
                </div>
              )}

              {isExhibition &&
                this.renderExhibitionLocationSchedule(locationInstances)}

              {!isExhibition &&
                this.renderRegularLocationSchedule(locationInstances)}
            </div>
          );
        })}
      </div>
    );
  }

  renderLocationLink(location) {
    const { isPreview } = this.props;
    const addressPoint = _.get(location, ['address', 'point'], '').slice(1, -1);
    const address = _.get(location, ['address', 'address']);
    const isPlacePublished = _.get(location, ['place', 'published']);
    const place = _.get(location, ['place', 'title'], null);
    const isPlaceExistAndPublished = place && isPlacePublished;
    const locationUrl = `http://maps.google.com/?q=${address}&ll=${
      addressPoint
    }`;

    const LocationLinkElement = isPreview ? 'span' : 'a';
    const LocationLinkElementProps = isPreview
      ? {}
      : { href: locationUrl, target: '_blank' };
    const locationLinkStyleName = cx('location__address__text', {
      'location__address__text--disabled': isPreview,
    });
    return address ? (
      <div styleName="location__address">
        <Icon
          name="pin"
          color="green"
          fontSize="20px"
          containerClassName={styles.location__address__icon}
        />
        <LocationLinkElement
          styleName={locationLinkStyleName}
          {...LocationLinkElementProps}
        >
          {isPlaceExistAndPublished && (
            <span>
              <b>
                <Translate value={place} />
              </b>,{' '}
            </span>
          )}
          {address}
        </LocationLinkElement>
      </div>
    ) : null;
  }

  renderLocations() {
    const { event: { locations } } = this.props;

    return locations.map(location => {
      const addressPoint = _.get(location, ['address', 'point'], '').slice(
        1,
        -1,
      );
      const mapCenter = addressPoint.length
        ? addressPoint.split(',').map(_.toNumber)
        : null;
      const address = _.get(location, ['address', 'address']);
      const locationUrl = `http://maps.google.com/?q=${address}&ll=${
        addressPoint
      }`;
      const locationDesc = _.get(location, 'description', null);
      const locationDescExist =
        _.isObject(locationDesc) && Object.keys(locationDesc).length > 0;

      return (
        <div key={location.id} styleName="location-wrap">
          <div styleName="location">
            {this.renderLocationLink(location)}

            {locationDescExist && (
              <div styleName="location__desc">
                <Translate value={locationDesc} />
              </div>
            )}
          </div>
          {mapCenter && (
            <GoogleMap center={mapCenter} zoom={14} height={543}>
              <MapMarker
                lat={mapCenter[0]}
                lng={mapCenter[1]}
                locationUrl={locationUrl}
              />
            </GoogleMap>
          )}
        </div>
      );
    });
  }

  render() {
    const {
      event,
      prices,
      contacts,
      urls,
      media,
      viewport: { isMobile },
      isPreview,
      isEmbedded,
    } = this.props;
    const { organiser } = event;
    const { title, description } = event;
    const images = media.map(m => ({
      src: m.url,
      thumbnail: _.get(m, ['links', 'thumb', 'sm']),
      width: m.width,
      height: m.height,
    }));
    const schedulingType = EventSchedulingTypeEnum.of(event.schedulingType);
    const isSpecificDates =
      schedulingType === EventSchedulingTypeEnum.SPECIFIC_DATES;
    const organiserPublished = _.get(organiser, 'published');
    const pricingComment = _.get(event, 'pricingComment');
    const showOrganiserProfileButton =
      !isPreview && !isEmbedded && organiserPublished;

    return (
      <div styleName="container">
        <div styleName="content">
          {this.renderNav()}

          <div styleName="section">
            <h1 styleName="title">
              <Translate value={title} />
            </h1>

            {this.renderFormatAndRating()}

            {!isPreview &&
              isMobile &&
              organiserPublished &&
              this.renderOrganiserProfileBtn()}

            {this.renderTags()}

            {this.renderAudienceInfo()}

            <div styleName="mobile-prices">
              <EventDetailsSidebar
                prices={prices}
                pricingComment={pricingComment}
                pricesOnly
                isPreview={isPreview}
              />
            </div>

            <ReactScrollElement name="what">
              <div styleName="description">
                <Translate
                  value={description}
                  multiLine
                  multiLineParams={{ inserBr: false, tag: 'p' }}
                >
                  {translation => (
                    <Linkifier
                      renderer={({ href, children }) =>
                        isPreview ? (
                          <span styleName="description__disabled-link">
                            {children}
                          </span>
                        ) : (
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={href}
                          >
                            {children}
                          </a>
                        )
                      }
                    >
                      {translation}
                    </Linkifier>
                  )}
                </Translate>
              </div>
            </ReactScrollElement>

            <div className="gallery">
              <Gallery numberThumbnailsShow={5} images={images} />
            </div>
          </div>

          <ReactScrollElement name="when">
            <div styleName="section">
              <h2 styleName="section_title">
                <FormattedMessage {...words.when} />
              </h2>

              {isSpecificDates
                ? this.renderSpecificDatesWhen()
                : this.renderRegularWhen()}
            </div>
          </ReactScrollElement>

          <ReactScrollElement name="where">
            <div styleName="section">
              <h2 styleName="section_title">
                <FormattedMessage {...words.where} />
              </h2>
              {this.renderLocations()}
            </div>
          </ReactScrollElement>
        </div>
        <div styleName="sidebar">
          {isMobile ? (
            <EventDetailsSidebar
              contacts={contacts}
              urls={urls}
              locations={event.locations}
              withoutPrices
              isPreview={isPreview}
            />
          ) : (
            <EventDetailsSidebar
              contacts={contacts}
              urls={urls}
              prices={prices}
              locations={event.locations}
              renderOrganiserProfileBtn={
                showOrganiserProfileButton
                  ? this.renderOrganiserProfileBtn
                  : null
              }
              pricingComment={pricingComment}
              isPreview={isPreview}
            />
          )}
        </div>
      </div>
    );
  }
}

EventDetailsMain.propTypes = propTypes;
EventDetailsMain.defaultProps = defaultProps;

const organiserIdSelector = (state, props) =>
  _.get(props, ['event', 'organiserId']);

const showEditEventSelector = createSelector(
  makeSelectIsAuthenticated(),
  makeSelectUserOrganisers(),
  organiserIdSelector,
  (isAuthenticated, userOrganisers, organiserId) =>
    isAuthenticated && !!_.find(userOrganisers, ['id', organiserId]),
);

function mapStateToProps(state, props) {
  return {
    showEditEvent: showEditEventSelector(state, props),
  };
}

export default compose(connect(mapStateToProps), withViewport(), injectIntl)(
  EventDetailsMain,
);
