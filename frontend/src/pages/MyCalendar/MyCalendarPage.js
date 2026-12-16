/**
 * MyCalendarPage
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { injectIntl, intlShape, FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import moment from 'moment';
import Helmet from 'react-helmet';
import cx from 'classnames';
import { compose } from 'recompose';
import _ from 'lodash';

import { Grid } from 'components/Grid';
import { routerActions } from 'core/router';
import Icon from 'components/Icon';
import Button from 'components/Button';
import OrganiserEvents from 'containers/OrganiserEvents';
import ComponentLoading from 'core/components/ComponentLoading';
import Tooltip from 'components/Tooltip';
import { words, actionsMessages } from 'commonMessages';
import { organiserActions } from 'services/api/actions';
import { actions as modalActions } from 'containers/ModalProvider';
import { getFacebookLink } from './utils';
import WebsiteModal from './WebsiteModal';
import PaymentStatusModal from './PaymentStatusModal';
import messages from './messages';
import girlImg from './img/girl.svg';
import calendarImg from './img/calendar.svg';
import brochureImg from './img/brochure.svg';
import styles from './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  createEmbeddedCalendar: PropTypes.func.isRequired,
  readEmbeddedCalendar: PropTypes.func.isRequired,
  push: PropTypes.func.isRequired,
  replace: PropTypes.func.isRequired,
  showWebsiteModal: PropTypes.func.isRequired,
  showPaymentStatusModal: PropTypes.func.isRequired,

  organiserId: PropTypes.number,
  paymentStatus: PropTypes.string,
};

const defaultProps = {
  organiserId: null,
  paymentStatus: null,
};

class MyCalendarPage extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      calendarData: props.calendar,
      isLoading: false,
    };
  }

  UNSAFE_componentWillMount() {
    const {
      organiserId,
      paymentStatus,
      showPaymentStatusModal,
      replace,
    } = this.props;

    if (paymentStatus === 'payment-success') {
      const handleClose = () => replace(`/my-calendar/${organiserId}`);
      showPaymentStatusModal(handleClose);
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.organiserId !== this.props.organiserId) {
      this.handleReadCalendar(nextProps.organiserId);
    }
  }

  handleReadCalendar = organiserId => {
    const { readEmbeddedCalendar } = this.props;

    this.setState({
      calendarData: null,
      isLoading: true,
    });

    readEmbeddedCalendar(organiserId).then(resp => {
      if (!resp.error) {
        this.setState({
          calendarData: resp.payload,
          isLoading: false,
        });
      } else {
        this.setState({
          calendarData: null,
          isLoading: false,
        });
      }
    });
  };

  handleButtonClick = () => {
    const { calendarData } = this.state;
    const { organiserId, push } = this.props;

    if (calendarData) {
      push(`/calendar-payment/${organiserId}`);
    } else {
      this.props.createEmbeddedCalendar(organiserId).then(resp => {
        if (!resp.error) {
          this.setState({
            calendarData: resp.payload,
          });
        }
      });
    }
  };

  handleWebsiteClick = () => {
    const { calendarData } = this.state;
    const { showWebsiteModal } = this.props;

    const iFrame = `<iframe src="https://evt.life/organiser-calendar/${
      calendarData.id
    }" height="100%" width="100%" style="border: none"></iframe> `;

    showWebsiteModal(iFrame);
  };

  renderCalendarNotExistsDesc = () => {
    return (
      <div>
        <FormattedMessage {...messages.calendarControlDesc1} />
        <span styleName="social-span">
          <Icon
            source="fa"
            name={['fab', 'facebook']}
            fontSize="24px"
            styleName="social-icon facebook"
            containerClassName={styles['social-icon-container']}
          />
          <FormattedHTMLMessage {...messages.facebookPage} />
        </span>{' '}
        <FormattedMessage {...words.or} />
        <Tooltip
          getTooltipContainer={_.identity}
          overlay={<FormattedMessage {...messages.commingSoon} />}
          size="small"
          type="dark"
        >
          <span styleName="social-span">
            <Icon
              source="local"
              name="vk-square"
              fontSize="24px"
              styleName="social-icon vk"
              containerClassName={styles['social-icon-container']}
            />
            <FormattedHTMLMessage {...messages.vkCommunity} />
          </span>
        </Tooltip>
      </div>
    );
  };

  renderCalendarExistsDesc = () => {
    const { calendarData } = this.state;
    const { organiserId } = this.props;
    const calendarEnabled = _.get(calendarData, 'enabled', false);
    const socialLinkStyleName = cx('social-link', {
      'social-link--disabled': !calendarEnabled,
    });
    const LinkComponent = calendarEnabled ? 'a' : 'span';
    const linkProps = calendarEnabled
      ? {
          href: getFacebookLink(calendarData.id, organiserId),
          target: '_blank',
        }
      : {};
    const websiteButtonStyle = cx('website-button', {
      'website-button--disabled': !calendarEnabled,
    });

    return (
      <div>
        <FormattedMessage {...messages.calendarControlDesc2} />
        <br />
        <Tooltip
          getTooltipContainer={_.identity}
          overlay={<FormattedMessage {...messages.disabledTooltip} />}
          size="small"
          type="dark"
          showTooltip={!calendarEnabled}
        >
          <button
            styleName={websiteButtonStyle}
            onClick={this.handleWebsiteClick}
            disabled={!calendarEnabled}
            id="my_calendar-calendar_control-website_button"
          >
            <FormattedMessage {...messages.website} />
          </button>
        </Tooltip>
        <Tooltip
          getTooltipContainer={_.identity}
          overlay={<FormattedMessage {...messages.disabledTooltip} />}
          size="small"
          type="dark"
          showTooltip={!calendarEnabled}
        >
          <LinkComponent
            {...linkProps}
            styleName={socialLinkStyleName}
            id="my_calendar-calendar_control-facebook_button"
          >
            <Icon
              source="fa"
              name={['fab', 'facebook']}
              fontSize="24px"
              styleName="social-icon facebook"
              containerClassName={styles['social-icon-container']}
            />
            <FormattedHTMLMessage {...messages.facebookPage} />
          </LinkComponent>
        </Tooltip>{' '}
        <FormattedMessage {...words.or} />
        <Tooltip
          getTooltipContainer={_.identity}
          overlay={<FormattedMessage {...messages.commingSoon} />}
          size="small"
          type="dark"
        >
          <span
            styleName="social-link social-link--disabled"
            id="my_calendar-calendar_control-vk_button"
          >
            <Icon
              source="local"
              name="vk-square"
              fontSize="24px"
              styleName="social-icon vk"
              containerClassName={styles['social-icon-container']}
            />
            <FormattedHTMLMessage {...messages.vkCommunity} />
          </span>
        </Tooltip>
      </div>
    );
  };

  renderButtonDesc = () => {
    const { calendarData } = this.state;

    if (!calendarData)
      return (
        <div styleName="button-desc">
          <FormattedMessage {...messages.trialPeriod} />
        </div>
      );

    const { enabled, secondsLeft, endsAt } = calendarData;

    if (!enabled)
      return (
        <div styleName="button-desc button-desc--orange">
          <FormattedMessage {...messages.expired} />
        </div>
      );

    const daysLeft = moment.duration(secondsLeft, 'seconds').days();
    const dateUntil = enabled && moment(endsAt).format('DD MMMM YYYY');
    const orangeText = daysLeft <= 7;
    const butonDescStyle = cx('button-desc', {
      'button-desc--orange': orangeText,
    });

    return (
      <div styleName={butonDescStyle}>
        <FormattedMessage {...messages.expiresOn} /> {dateUntil}
      </div>
    );
  };

  renderCalendarControl() {
    const { calendarData } = this.state;
    const buttonMessage = calendarData
      ? messages.extend
      : messages.startFreeTrial;

    return (
      <div styleName="calendar-control-container">
        <img styleName="icon" src={girlImg} alt="" />
        <div styleName="calendar-control">
          <h2>
            <FormattedMessage {...messages.calendarControlHeader} />
          </h2>
          {calendarData
            ? this.renderCalendarExistsDesc()
            : this.renderCalendarNotExistsDesc()}
        </div>
        <div styleName="button-container">
          <Button
            type="success"
            onClick={this.handleButtonClick}
            styleName="button"
            id="my_calendar-calendar_control-extend_button"
          >
            <FormattedMessage {...buttonMessage} />
          </Button>
          {this.renderButtonDesc()}
        </div>
      </div>
    );
  }
  renderMain() {
    const { isLoading } = this.state;
    const { organiserId } = this.props;

    return (
      <div styleName="container">
        <h1>
          <FormattedMessage {...messages.header} />
        </h1>

        {isLoading ? (
          <div styleName="calendar-control-container">
            <ComponentLoading />
          </div>
        ) : (
          this.renderCalendarControl()
        )}

        <div styleName="events-links-container">
          <div styleName="link-block" id="my_calendar-events_links-add_event">
            <img styleName="icon" src={brochureImg} alt="" />
            <h2>
              <FormattedMessage {...actionsMessages.addEvent} />
            </h2>
            <FormattedHTMLMessage
              {...messages.addEventDesc}
              values={{ link: `/add-event?organiser=${organiserId}` }}
            />
          </div>
          <div styleName="link-block" id="my_calendar-events_links-edit_event">
            <img styleName="icon" src={calendarImg} alt="" />
            <h2>
              <FormattedMessage {...messages.editEventHeader} />
            </h2>
            <FormattedHTMLMessage
              {...messages.editEventDesc}
              values={{ link: `/my-events/${organiserId}` }}
            />
          </div>
        </div>

        <OrganiserEvents organiserId={organiserId} />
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

MyCalendarPage.propTypes = propTypes;
MyCalendarPage.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    createEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.createEmbeddedCalendar(organiserId)),
    readEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.readEmbeddedCalendar(organiserId)),
    push: link => dispatch(routerActions.push(link)),
    replace: link => dispatch(routerActions.replace(link)),
    showWebsiteModal: iFrame =>
      dispatch(
        modalActions.showModal({
          component: WebsiteModal,
          iFrame,
        }),
      ),
    showPaymentStatusModal: handleClose =>
      dispatch(
        modalActions.showModal({
          component: PaymentStatusModal,
          handleClose,
        }),
      ),
  };
}

export default compose(
  connect(null, mapDispatchToProps),
  injectIntl,
)(MyCalendarPage);
