/**
 * CalendarInfo
 */

import React from 'react';
import PropTypes from 'prop-types';
import {
  injectIntl,
  intlShape,
  FormattedMessage,
  FormattedHTMLMessage,
} from 'react-intl';
import Helmet from 'react-helmet';
import Slider from 'react-slick';
import { connect } from 'react-redux';
import { compose } from 'recompose';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { Grid } from 'components/Grid';
import Link from 'containers/Link';
import Tooltip from 'components/Tooltip';
import { actionsMessages } from 'commonMessages';
import {
  makeSelectIsAuthenticated,
  makeSelectNormalizedUserOrganisers,
} from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import messages from './messages';
import styles from './styles.scss';

import weekImgRu from './img/week_ru.png';
import monthImgRu from './img/month_ru.png';
import listImgRu from './img/list_ru.png';
import weekImgEn from './img/week_en.png';
import monthImgEn from './img/month_en.png';
import listImgEn from './img/list_en.png';
import step1ImgEn from './img/step_1_en.png';
import step2ImgEn from './img/step_2_en.png';
import step3ImgEn from './img/step_3_en.png';
import step1ImgRu from './img/step_1_ru.png';
import step2ImgRu from './img/step_2_ru.png';
import step3ImgRu from './img/step_3_ru.png';
import step1ImgFr from './img/step_1_fr.png';
import step2ImgFr from './img/step_2_fr.png';
import step3ImgFr from './img/step_3_fr.png';

const sliderSettings = {
  slidesToShow: 1,
  slidesToScroll: 1,
  arrows: false,
  autoplay: true,
  autoplaySpeed: 5000,
  infinite: true,
  dots: true,
  adaptiveHeight: true,
  draggable: true,
  useCSS: true,
  variableWidth: true,
  dotsClass: styles['slider-dots'],
};

const propTypes = {
  intl: intlShape.isRequired,

  locale: PropTypes.string,
  isAuthenticated: PropTypes.bool,
  userOrganisers: PropTypes.array,
};

const defaultProps = {
  locale: '',
  isAuthenticated: false,
  userOrganisers: [],
};

const getSliderImgs = locale => {
  const slides = {};

  switch (locale) {
    case 'ru':
      slides.week = weekImgRu;
      slides.month = monthImgRu;
      slides.list = listImgRu;
      break;
    case 'en':
      slides.week = weekImgEn;
      slides.month = monthImgEn;
      slides.list = listImgEn;
      break;
    default:
      slides.week = weekImgEn;
      slides.month = monthImgEn;
      slides.list = listImgEn;
      break;
  }

  return slides;
};

const getStepsImgs = locale => {
  const steps = {};

  switch (locale) {
    case 'en':
      steps.step1 = step1ImgEn;
      steps.step2 = step2ImgEn;
      steps.step3 = step3ImgEn;
      break;
    case 'ru':
      steps.step1 = step1ImgRu;
      steps.step2 = step2ImgRu;
      steps.step3 = step3ImgRu;
      break;
    case 'fr':
      steps.step1 = step1ImgFr;
      steps.step2 = step2ImgFr;
      steps.step3 = step3ImgFr;
      break;
    default:
      steps.step1 = step1ImgEn;
      steps.step2 = step2ImgEn;
      steps.step3 = step3ImgEn;
      break;
  }

  return steps;
};

class CalendarInfo extends React.PureComponent {
  renderSlider() {
    const { locale } = this.props;
    const sliderImgs = getSliderImgs(locale);

    return (
      <div styleName="slider-container">
        <Slider {...sliderSettings}>
          <div styleName="slide">
            <img
              styleName="slide-img"
              src={sliderImgs.week}
              width="690"
              height="460"
              alt="week"
            />
          </div>
          <div styleName="slide">
            <img
              styleName="slide-img"
              src={sliderImgs.month}
              width="690"
              height="460"
              alt="month"
            />
          </div>
          <div styleName="slide">
            <img
              styleName="slide-img"
              src={sliderImgs.list}
              width="690"
              height="460"
              alt="list"
            />
          </div>
        </Slider>
      </div>
    );
  }

  renderMain() {
    const { isAuthenticated, userOrganisers, locale } = this.props;

    const enableLinks = isAuthenticated && !_.isEmpty(userOrganisers);
    const LinkComponent = enableLinks ? Link : 'span';
    const linkProps = enableLinks
      ? {
          to: `/my-calendar/${userOrganisers[0].id}`,
          target: '_blank',
        }
      : {};
    const stepsImgs = getStepsImgs(locale);

    return (
      <div styleName="container">
        <h1>
          <FormattedMessage {...messages.header} />
        </h1>

        {this.renderSlider()}

        <div styleName="learn-more">
          <FormattedMessage {...messages.learnMoreDesc} />
          <a
            href="http://solutions.evt.life/"
            styleName="learn-more__link"
            rel="noopener noreferrer"
            target="_blank"
          >
            <FormattedMessage {...actionsMessages.learnMore} />
          </a>
        </div>

        <div styleName="steps-container">
          <div styleName="step">
            <h2>
              <FormattedMessage {...messages.step} /> 1
            </h2>

            <div styleName="steps-desc">
              <FormattedHTMLMessage
                {...messages.step1Desc}
                values={{ link: '/add-event' }}
              />
            </div>

            <img styleName="step-img" src={stepsImgs.step1} alt="" />
          </div>
          <div styleName="step">
            <h2>
              <FormattedMessage {...messages.step} /> 2
            </h2>

            <div styleName="steps-desc">
              <Tooltip
                getTooltipContainer={_.identity}
                overlay={<FormattedMessage {...messages.tooltip} />}
                size="small"
                type="dark"
                showTooltip={!enableLinks}
              >
                <LinkComponent {...linkProps} styleName="my-calendar-link">
                  <FormattedMessage {...messages.step2DescLink} />
                </LinkComponent>
              </Tooltip>{' '}
              <FormattedMessage {...messages.step2DescRest} />
            </div>

            <img styleName="step-img" src={stepsImgs.step2} alt="" />
          </div>
          <div styleName="step">
            <h2>
              <FormattedMessage {...messages.step} /> 3
            </h2>

            <div styleName="steps-desc">
              <Tooltip
                getTooltipContainer={_.identity}
                overlay={<FormattedMessage {...messages.tooltip} />}
                size="small"
                type="dark"
                showTooltip={!enableLinks}
              >
                <LinkComponent {...linkProps} styleName="my-calendar-link">
                  <FormattedMessage {...messages.step3DescLink} />
                </LinkComponent>
              </Tooltip>{' '}
              <FormattedMessage {...messages.step3DescRest} />
            </div>

            <img styleName="step-img" src={stepsImgs.step3} alt="" />
          </div>
        </div>
      </div>
    );
  }

  render() {
    const { intl: { formatMessage } } = this.props;
    return (
      <Grid maxWidth={1128} wide>
        <Helmet title={formatMessage(messages.metaTitle)} />
        {this.renderMain()}
      </Grid>
    );
  }
}

CalendarInfo.propTypes = propTypes;
CalendarInfo.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  locale: makeSelectLocale(),
  isAuthenticated: makeSelectIsAuthenticated(),
  userOrganisers: makeSelectNormalizedUserOrganisers(),
});

export default compose(connect(mapStateToProps), injectIntl)(CalendarInfo);
