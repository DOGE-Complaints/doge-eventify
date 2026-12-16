import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import { capitalize } from 'lodash';
import cx from 'classnames';

import facebookIcon from './facebook.svg';
import googleIcon from './google.svg';
import messages from './messages';
import './styles.scss';

function getProviderIcon(provider) {
  let icon;
  if (provider === 'facebook') {
    icon = facebookIcon;
  } else if (provider === 'google') {
    icon = googleIcon;
  }
  return icon;
}

function LoginButton({ provider, onClick, simpleTitle, centered }) {
  const styleName = cx('social-button', {
    'social-button--simple-title': simpleTitle,
    'social-button--centered': centered,
  });
  const iconStyleName = cx('icon', {
    'icon--normal': !centered,
    'icon--centered': centered,
  });

  return (
    /* eslint-disable jsx-a11y/no-static-element-interactions */
    <button type="button" styleName={styleName} onClick={onClick}>
      <div styleName={iconStyleName}>
        <img src={getProviderIcon(provider)} alt="" />
      </div>

      {simpleTitle ? (
        <div styleName="text">{capitalize(provider)}</div>
      ) : (
        <div styleName="text">
          <FormattedMessage {...messages.loginWith} />
          <br />
          {capitalize(provider)}
        </div>
      )}
    </button>
  );
}

LoginButton.propTypes = {
  provider: PropTypes.oneOf(['facebook', 'google']).isRequired,
  onClick: PropTypes.func.isRequired,

  simpleTitle: PropTypes.bool,
};

LoginButton.defaultProps = {
  simpleTitle: false,
};

export default LoginButton;
