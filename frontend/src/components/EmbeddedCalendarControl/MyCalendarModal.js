/**
 * MyCalendarModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';
import moment from 'moment';
import CopyToClipboard from 'react-copy-to-clipboard';

import EvtConfig from 'core/evt-config';
import { withViewport } from 'core/responsive';
import { addNotification } from 'core/notifications';
import ModalDialog from 'components/ModalDialog';
import Button from 'components/Button';
import Icon from 'components/Icon';
import CopyToClipboardBtn from 'components/CopyToClipboardBtn';
import { Row, Col } from 'components/Grid';
import { actionsMessages } from 'commonMessages';
import { getFacebookLink } from './utils';
import messages from './messages';

import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,
  onChangeCalendarStatus: PropTypes.func.isRequired,
  viewport: PropTypes.object.isRequired,

  initialData: PropTypes.object,
  style: PropTypes.object,
};

const defaultProps = {
  initialData: {},
  style: null,
};

class MyCalendarModal extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      calendarData: {},
    };
  }

  UNSAFE_componentWillMount() {
    this.setState({
      calendarData: this.props.initialData,
    });
  }

  handleCopyToClipboard = () => {
    this.props.notify({
      status: 'success',
      message: <FormattedMessage {...messages.linkCopiedNotification} />,
      dismissible: true,
      dismissAfter: 3000,
    });
  };

  handleChangeCalendarStatus = status => {
    this.props.onChangeCalendarStatus(status).then(resp => {
      this.setState({
        calendarData: resp.payload,
      });
    });
  };

  render() {
    const { hideModal, style, viewport: { isMobile } } = this.props;
    const {
      enabled,
      enabledAt,
      id,
      organiserId,
      secondsLeft,
    } = this.state.calendarData;

    const enabledAtDate = moment(enabledAt, 'YYYY-MM-DD HH:mm:ss');
    const daysLeft = moment.duration(secondsLeft, 'seconds').humanize();
    const dateUntil =
      enabled && enabledAtDate.add(secondsLeft, 'seconds').format('DD/MM/YYYY');

    const link = `${EvtConfig.stage.origin}/organiser-calendar/${id}`;
    const changeStatus = () => {
      const status = enabled ? 'disable' : 'enable';
      this.handleChangeCalendarStatus(status);
    };
    const facebookLink = getFacebookLink(id, organiserId);
    const activateMessage = isMobile
      ? actionsMessages.activate
      : messages.activateCalendar;
    const deactivateMessage = isMobile
      ? actionsMessages.deactivate
      : messages.deactivateCalendar;
    const copyMessage = isMobile
      ? actionsMessages.copy
      : actionsMessages.copyTheLink;

    return (
      <ModalDialog
        hideModal={hideModal}
        size="medium"
        titleIntl={messages.myCalendar}
        style={style}
      >
        <p>
          <FormattedMessage {...messages.myCalendarDescPart1} />
        </p>
        <div styleName="link-container">
          <CopyToClipboardBtn
            url={link}
            onCopy={this.handleCopyToClipboard}
            hidden={false}
          >
            <div styleName="link-text-container">
              <a href={link} target="_blank">
                {link}
              </a>
            </div>
          </CopyToClipboardBtn>
        </div>
        <p>
          {enabled ? (
            <FormattedMessage
              {...messages.myCalendarDescPart2Variant1}
              values={{ dateUntil }}
            />
          ) : (
            <FormattedMessage
              {...messages.myCalendarDescPart2Variant2}
              values={{ daysLeft }}
            />
          )}
        </p>

        <div styleName="social-paragraph">
          <FormattedMessage {...messages.embedToSocial} />
          <a href={facebookLink}>
            <div styleName="facebook-container">
              <div styleName="facebook-icon">
                <Icon
                  source="fa"
                  name={['fab', 'facebook-f']}
                  fontSize="24px"
                />
              </div>
              <div styleName="facebook-link">Facebook</div>
            </div>
          </a>
        </div>

        <Row end="xs" styleName="buttons-row">
          <Col auto styleName="deactivate-button column">
            <Button type={enabled ? 'info' : 'success'} onClick={changeStatus}>
              {enabled ? (
                <FormattedMessage {...deactivateMessage} />
              ) : (
                <FormattedMessage {...activateMessage} />
              )}
            </Button>
          </Col>
          <Col auto styleName="column">
            <CopyToClipboard text={link} onCopy={this.handleCopyToClipboard}>
              <Button type="success">
                <FormattedMessage {...copyMessage} />
              </Button>
            </CopyToClipboard>
          </Col>
          <Col auto styleName="column">
            <Button type="info" onClick={hideModal}>
              <FormattedMessage {...actionsMessages.closeText} />
            </Button>
          </Col>
        </Row>
      </ModalDialog>
    );
  }
}

MyCalendarModal.propTypes = propTypes;
MyCalendarModal.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
  };
}

export default connect(null, mapDispatchToProps)(
  withViewport()(MyCalendarModal),
);
