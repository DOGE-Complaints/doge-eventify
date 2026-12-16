import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';

import Button from 'components/Button';
import picCalendar from './img/pic-calendar.svg';
import messages from './messages';
import './styles.scss';

function FirstStage({ onCreate, hideModal }) {
  return (
    <div>
      <img src={picCalendar} alt="pic-calendar" styleName="calendar-pic" />

      <p>
        <FormattedHTMLMessage {...messages.firstTimeDescPart1} />
      </p>
      <p>
        <FormattedHTMLMessage {...messages.firstTimeDescPart2} />
      </p>
      <p>
        <FormattedHTMLMessage {...messages.firstTimeDescPart3} />
      </p>

      <div styleName="centred-buttons-container">
        <Button type="success" onClick={onCreate} styleName="centred-button">
          <FormattedMessage {...messages.yesActivate} />
        </Button>
        <Button type="info" onClick={hideModal} styleName="centred-button">
          <FormattedMessage {...messages.noThankYou} />
        </Button>
      </div>
    </div>
  );
}

FirstStage.propTypes = {
  onCreate: PropTypes.func.isRequired,
  hideModal: PropTypes.func.isRequired,
};

export default FirstStage;
