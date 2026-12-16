/**
 * CookieAlert
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import withUIFlags from 'containers/UIFlags';
import { actionsMessages } from 'commonMessages';
import messages from './messages';
import './styles.scss';

const propTypes = {
  setUIBoolFlag: PropTypes.func.isRequired,

  UIFlags: PropTypes.object,
};

const defaultProps = {
  UIFlags: {},
};

class CookieAlert extends React.PureComponent {
  handleButtonClick = () => {
    const { setUIBoolFlag, UIFlags } = this.props;
    const cookieAlertShown = _.get(UIFlags, 'cookieAlertShown', false);

    if (!cookieAlertShown) setUIBoolFlag('cookieAlertShown');
  };

  render() {
    const { UIFlags } = this.props;
    const cookieAlertShown = _.get(UIFlags, 'cookieAlertShown', false);

    return cookieAlertShown ? null : (
      <div styleName="container">
        <FormattedMessage {...messages.alert} />
        <button
          type="button"
          onClick={this.handleButtonClick}
          styleName="button"
        >
          <FormattedMessage {...actionsMessages.accept} />
        </button>
      </div>
    );
  }
}

CookieAlert.propTypes = propTypes;
CookieAlert.defaultProps = defaultProps;

export default withUIFlags(CookieAlert);
