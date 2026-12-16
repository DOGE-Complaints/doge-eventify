/**
 * UnsupportedBrowserModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';

import ModalDialog from 'components/ModalDialog';
import Button from 'components/Button';
import { actionsMessages, phrases } from 'commonMessages';
import iconEdge from './img/icon-edge.svg';
import iconChrome from './img/icon-chrome.svg';
import iconFirefox from './img/icon-ff.svg';
import iconSafari from './img/icon-safari.svg';
import iconOpera from './img/icon-opera.svg';
import iconYandex from './img/icon-yandex.svg';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
};

const browsers = [
  {
    label: 'Edge',
    img: iconEdge,
    link: 'https://www.microsoft.com/en-us/download/details.aspx?id=48126',
  },
  {
    label: 'Chrome',
    img: iconChrome,
    link: 'https://www.google.com/chrome/browser/desktop/index.html',
  },
  {
    label: 'Firefox',
    img: iconFirefox,
    link: 'https://www.mozilla.org/en-US/firefox/',
  },
  {
    label: 'Safari',
    img: iconSafari,
    link: 'https://support.apple.com/downloads/safari',
  },
  {
    label: 'Opera',
    img: iconOpera,
    link: 'https://www.opera.com/download',
  },
  {
    label: 'Yandex',
    img: iconYandex,
    link: 'https://browser.yandex.com/',
  },
];

function UnsupportedBrowserModal({ hideModal }) {
  return (
    <ModalDialog
      titleIntl={phrases.dearFriend}
      hideModal={hideModal}
      size="xmedium"
      theme="light"
      titleCentred
    >
      <div styleName="container">
        <p>
          <FormattedHTMLMessage {...messages.paragraphFirst} />
        </p>
        <p>
          <FormattedMessage {...messages.paragraphSecond} />
        </p>

        <div styleName="icons-container">
          {browsers.map(({ label, img, link }) => (
            <div key={label} styleName="icon-container">
              <a href={link} target="_blank">
                <img src={img} alt={label} />
              </a>
              <div>{label}</div>
            </div>
          ))}
        </div>

        <Button type="success" styleName="button" onClick={hideModal}>
          <FormattedMessage {...actionsMessages.gotIt} />
        </Button>
      </div>
    </ModalDialog>
  );
}

UnsupportedBrowserModal.propTypes = propTypes;

export default UnsupportedBrowserModal;
