import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';

import Alert from 'components/Alert';
import Button from 'components/Button';
import { addEventMessages, editOrganiserMessages } from './messages';
import addEventStickyButtonsMessages from 'components/AddEventStickyButtons/messages';

import './styles.scss';

const selectMessages = page => {
  switch (page) {
    case 'addEvent':
      return addEventMessages;
    case 'editOrganiser':
      return editOrganiserMessages;
    default:
      return null;
  }
};

function BlockedIfPublishedAlert({ onWithdrawFromReview, onUnpublish, page }) {
  const isAddEvent = page === 'addEvent';
  const messages = selectMessages(page);
  const buttonLabelMsg = isAddEvent
    ? addEventStickyButtonsMessages.withdrawFromReview
    : messages.buttonLabel;
  const onClick = isAddEvent ? onWithdrawFromReview : onUnpublish;

  return (
    <Alert>
      <p>
        <FormattedHTMLMessage {...messages.blockedBannerPart1} />
      </p>
      <p>
        <FormattedHTMLMessage {...messages.blockedBannerPart2} />
      </p>
      <Button
        styleName="event-published-alert__button"
        onClick={onClick}
        type="success"
      >
        <FormattedMessage {...buttonLabelMsg} />
      </Button>
    </Alert>
  );
}

BlockedIfPublishedAlert.propTypes = {
  page: PropTypes.string.isRequired,
  onWithdrawFromReview: PropTypes.func,
  onUnpublish: PropTypes.func,
};

BlockedIfPublishedAlert.defaultProps = {
  onWithdrawFromReview: () => {},
  onUnpublish: () => {},
};

export default BlockedIfPublishedAlert;
