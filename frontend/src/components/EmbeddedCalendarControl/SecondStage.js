import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import CopyToClipboard from 'react-copy-to-clipboard';

import { withViewport } from 'core/responsive';
import Icon from 'components/Icon';
import Button from 'components/Button';
import CopyToClipboardBtn from 'components/CopyToClipboardBtn';
import { Row, Col } from 'components/Grid';
import { actionsMessages } from 'commonMessages';
import picCalendar from './img/pic-calendar.svg';
import messages from './messages';
import './styles.scss';

function SecondStage({
  link,
  date,
  hideModal,
  enabled,
  onCopy,
  onChangeStatus,
  viewport,
  facebookLink,
}) {
  const { isMobile } = viewport;
  const copyMessage = isMobile
    ? actionsMessages.copy
    : actionsMessages.copyTheLink;
  const changeStatus = () => {
    const status = enabled ? 'disable' : 'enable';
    onChangeStatus(status);
  };

  return (
    <div>
      <img src={picCalendar} alt="pic-calendar" styleName="calendar-pic" />
      <p>
        <FormattedHTMLMessage {...messages.existedCalendarDescPart1} />
      </p>
      <div styleName="link-container">
        <CopyToClipboardBtn url={link} onCopy={onCopy} hidden={false}>
          <div styleName="link-text-container">
            <a href={link} target="_blank">
              {link}
            </a>
          </div>
        </CopyToClipboardBtn>
      </div>

      <div styleName="social-paragraph">
        <FormattedMessage {...messages.embedToSocial} />
        <a href={facebookLink}>
          <div styleName="facebook-container">
            <div styleName="facebook-icon">
              <Icon source="fa" name={['fab', 'facebook-f']} fontSize="24px" />
            </div>
            <div styleName="facebook-link">Facebook</div>
          </div>
        </a>
      </div>

      <p>
        <FormattedHTMLMessage
          {...messages.existedCalendarDescPart2}
          values={{ date }}
        />
      </p>
      <p>
        <FormattedHTMLMessage {...messages.existedCalendarDescPart3} />
      </p>
      <p>
        <FormattedHTMLMessage {...messages.existedCalendarDescPart4} />
      </p>

      <Row end="xs" styleName="buttons-row">
        <Col auto styleName="deactivate-button">
          <Button type={enabled ? 'info' : 'success'} onClick={changeStatus}>
            {enabled ? (
              <FormattedMessage {...actionsMessages.deactivate} />
            ) : (
              <FormattedMessage {...actionsMessages.activate} />
            )}
          </Button>
        </Col>
        <Col auto>
          <Button type="info" onClick={hideModal}>
            <FormattedMessage {...actionsMessages.closeText} />
          </Button>
        </Col>
        <Col auto>
          <CopyToClipboard text={link} onCopy={onCopy}>
            <Button type="success">
              <FormattedMessage {...copyMessage} />
            </Button>
          </CopyToClipboard>
        </Col>
      </Row>
    </div>
  );
}

SecondStage.propTypes = {
  hideModal: PropTypes.func.isRequired,
  viewport: PropTypes.object.isRequired,
  onChangeStatus: PropTypes.func.isRequired,
  onCopy: PropTypes.func.isRequired,
  enabled: PropTypes.bool.isRequired,
  link: PropTypes.string.isRequired,
  date: PropTypes.string.isRequired,
  facebookLink: PropTypes.string.isRequired,
};

export default withViewport()(SecondStage);
