/**
 * EventDetailsIntro
 */

/* eslint-disable react/no-unused-prop-types */

import PropTypes from 'prop-types';

import React from 'react';
import { Link as ReactScrollLink } from 'react-scroll';
import { createStructuredSelector } from 'reselect';
import {
  FormattedMessage,
  FormattedPlural,
  injectIntl,
  intlShape,
} from 'react-intl';
import cx from 'classnames';
import moment from 'moment';
import _ from 'lodash';

import { EventSchedulingTypeEnum, UrlTypesEnum } from 'core/evt-enums';
import Translate from 'containers/Translate';
import ProgressiveImg from 'components/ProgressiveImg';
import { dateTime, phrases, actionsMessages } from 'commonMessages';
import styles from './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  cover: PropTypes.array.isRequired,
  date: PropTypes.string.isRequired,
  startsAt: PropTypes.string.isRequired,
  duration: PropTypes.number.isRequired,
  tags: PropTypes.array.isRequired,
  schedulingType: PropTypes.string.isRequired,
  urls: PropTypes.array.isRequired,

  showMoreSessionsLink: PropTypes.bool,
  withoutSignup: PropTypes.bool,
  isPreview: PropTypes.bool,
};

const defaultProps = {
  showMoreSessionsLink: false,
  withoutSignup: false,
  isPreview: false,
};

const propsSelector = createStructuredSelector({
  date: props =>
    props.date
      ? moment(props.date, 'YYYY-MM-DD').format('D MMMM YYYY, dddd')
      : null,
  weekDay: props =>
    props.date
      ? _.upperFirst(moment(props.date, 'YYYY-MM-DD').format('dddd'))
      : null,
  time: props => {
    const { startsAt, duration } = props;
    const startTime = moment(startsAt, 'HH:mm:ss');
    return `${startTime.format('HH:mm')} – ${startTime
      .add(duration, 'm')
      .format('HH:mm')}`;
  },
  durationHours: props => moment.duration(props.duration, 'm').hours(),
  durationMins: props => moment.duration(props.duration, 'm').minutes(),
  isExhibition: props => {
    const schedulingType = EventSchedulingTypeEnum.enumValueOf(
      props.schedulingType,
    );
    return schedulingType === EventSchedulingTypeEnum.EXHIBITION;
  },
  isSpecificDates: props => {
    const schedulingType = EventSchedulingTypeEnum.enumValueOf(
      props.schedulingType,
    );
    return schedulingType === EventSchedulingTypeEnum.SPECIFIC_DATES;
  },
});

class EventDetailsIntro extends React.PureComponent {
  renderSignUpButton = urls => {
    const { isPreview } = this.props;
    const signupUrl = _.find(
      urls,
      url => UrlTypesEnum.of(url.type) === UrlTypesEnum.EXTERNAL_SIGNUP,
    );

    if (!signupUrl) return null;

    const preparedUrl = /^https?:\/\//i.test(signupUrl.url)
      ? signupUrl.url
      : `http://${signupUrl.url}`;

    const SignupButtonElement = isPreview ? 'span' : 'a';
    const signupButtonElementProps = isPreview
      ? {}
      : { href: preparedUrl, target: '_blank', rel: 'noopener noreferrer' };
    const signupButtonStyleName = cx('sign-up__button', {
      'sign-up__button--disabled': isPreview,
    });

    return (
      <SignupButtonElement
        styleName={signupButtonStyleName}
        {...signupButtonElementProps}
      >
        <FormattedMessage {...actionsMessages.signUp} />
      </SignupButtonElement>
    );
  };

  render() {
    const {
      date,
      weekDay,
      time,
      isExhibition,
      durationHours,
      durationMins,
      isSpecificDates,
    } = propsSelector(this.props);
    const {
      cover,
      tags,
      showMoreSessionsLink,
      intl: { formatMessage },
      urls,
      withoutSignup,
      isPreview,
    } = this.props;

    const moreSessionsLinkStyleName = cx('more-sessions-link', {
      'more-sessions-link--disabled': isPreview,
    });

    return (
      <div styleName="container">
        <div styleName="cover-wrap">
          <ProgressiveImg
            styleName="cover-image"
            images={cover}
            imgClassName={styles['cover-image__element']}
          />
        </div>
        <div styleName="description">
          <div styleName="description_inner">
            {date && (
              <div styleName="date">{isSpecificDates ? date : weekDay}</div>
            )}
            <div styleName="time">
              <div>
                <span>
                  {isExhibition ? (
                    <FormattedMessage {...dateTime.openingHours} />
                  ) : (
                    <FormattedMessage {...dateTime.time} />
                  )}:&nbsp;
                </span>
                <b>{time}</b>
              </div>
              {!isExhibition && (
                <div>
                  <span>
                    <FormattedMessage {...dateTime.duration} />:{' '}
                  </span>
                  <b>
                    <span>{durationHours}&nbsp;</span>
                    <FormattedPlural
                      value={durationHours}
                      one={formatMessage(dateTime.hour)}
                      other={formatMessage(dateTime.hours)}
                    />
                    {durationMins > 0 && (
                      <span>&nbsp;{durationMins}&nbsp;</span>
                    )}
                    {durationMins > 0 && (
                      <FormattedPlural
                        value={durationMins}
                        one={formatMessage(dateTime.minute)}
                        other={formatMessage(dateTime.minutes)}
                      />
                    )}
                  </b>
                </div>
              )}

              {showMoreSessionsLink && (
                <div>
                  {isPreview ? (
                    <span styleName={moreSessionsLinkStyleName}>
                      <FormattedMessage {...phrases.moreSessions} />
                    </span>
                  ) : (
                    <ReactScrollLink
                      styleName={moreSessionsLinkStyleName}
                      to="when"
                      duration={500}
                      offset={-80}
                      smooth
                      isDynamic
                    >
                      <FormattedMessage {...phrases.moreSessions} />
                    </ReactScrollLink>
                  )}
                </div>
              )}
            </div>

            <div styleName="tags">
              {_.map(tags, ({ id, title }) => (
                <span key={id}>
                  #<Translate value={title} />{' '}
                </span>
              ))}
            </div>
            {withoutSignup || (urls && this.renderSignUpButton(urls))}
          </div>
        </div>
      </div>
    );
  }
}

EventDetailsIntro.propTypes = propTypes;
EventDetailsIntro.defaultProps = defaultProps;

export default injectIntl(EventDetailsIntro);
