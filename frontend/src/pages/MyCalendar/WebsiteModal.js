/**
 * WebsiteModal
 */

import PropTypes from 'prop-types';
import React from 'react';
import CopyToClipboard from 'react-copy-to-clipboard';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';

import ModalDialog from 'components/ModalDialog';
import Button from 'components/Button';
import { makeSelectLocale } from 'services/intl';
import { actionsMessages } from 'commonMessages';
import { addNotification } from 'core/notifications';
import wixLogo from './img/logo-wix.svg';
import wpLogo from './img/logo-wp.svg';
import stLogo from './img/logo-st.png';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,

  locale: PropTypes.string,
  iFrame: PropTypes.string,
  style: PropTypes.object,
};

const defaultProps = {
  locale: 'en',
  iFrame: '',
  style: null,
};

class WebsiteModal extends React.PureComponent {
  handleCopyToClipboard = () => {
    this.props.notify({
      status: 'success',
      message: <FormattedMessage {...messages.copiedNotification} />,
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  handleTextareaFocus = e => {
    try {
      e.target.select();

      if (document.execCommand('copy')) {
        this.handleCopyToClipboard();
      }
    } catch (err) {} // eslint-disable-line no-empty
  };

  getEmbeddingLink = framework => {
    const { locale } = this.props;

    let link = null;
    if (framework === 'wix') {
      switch (locale) {
        case 'ru':
          link =
            'https://manual-ru.evt.life/ispolzovanie-kalendarya-v-sotssetyah-i-na-saitah/vstraivanie-na-sait/vstroika-kalendarya-v-wix.html';
          break;
        case 'en':
          link =
            'https://manual-en.evt.life/your-calendar-with-shceduling/embed-into-your-site-or-social-networks/embedding-into-your-site/embedding-into-wix.html';
          break;
        case 'fr':
          link =
            'https://manual-fr.evt.life/chapter1/embed-into-your-site-or-social-networks/embedding-into-wix.html';
          break;
        default:
          link =
            'https://manual-en.evt.life/your-calendar-with-shceduling/embed-into-your-site-or-social-networks/embedding-into-your-site/embedding-into-wix.html';
          break;
      }
    } else if (framework === 'wp') {
      switch (locale) {
        case 'ru':
          link =
            'https://manual-ru.evt.life/ispolzovanie-kalendarya-v-sotssetyah-i-na-saitah/vstraivanie-na-sait/vstroika-kalendarya-v-wordpress.html';
          break;
        case 'en':
          link =
            'https://manual-en.evt.life/your-calendar-with-shceduling/embed-into-your-site-or-social-networks/embedding-into-your-site/embedding-into-wordpress.html';
          break;
        case 'fr':
          link =
            'https://manual-fr.evt.life/chapter1/embed-into-your-site-or-social-networks/embedding-into-wordpress.html';
          break;
        default:
          link =
            'https://manual-en.evt.life/your-calendar-with-shceduling/embed-into-your-site-or-social-networks/embedding-into-your-site/embedding-into-wordpress.html';
          break;
      }
    }

    return link;
  };

  render() {
    const { hideModal, iFrame, style } = this.props;

    return (
      <ModalDialog
        size="large"
        hideModal={hideModal}
        style={style}
        titleIntl={messages.websiteModalHeader}
      >
        <p styleName="website-modal-desc">
          <FormattedHTMLMessage {...messages.websiteModalDesc} />
        </p>

        <textarea
          styleName="website-modal-input"
          value={iFrame}
          onFocus={this.handleTextareaFocus}
          readOnly
        />

        <div styleName="website-modal-footer">
          <div>
            <FormattedMessage {...messages.howItWorksFor} />
            <a
              href={this.getEmbeddingLink('wix')}
              target="_blank"
              rel="noopener noreferrer"
              id="my_calendar-website_modal-wix_button"
            >
              <img styleName="logo-icon logo-icon-wix" src={wixLogo} alt="" />
            </a>
            <a
              href={this.getEmbeddingLink('wp')}
              target="_blank"
              rel="noopener noreferrer"
              id="my_calendar-website_modal-wp_button"
            >
              <img styleName="logo-icon" src={wpLogo} alt="" />
            </a>
            {/* <a
              href="https://manual-ru.evt.life/ispolzovanie-kalendarya-v-sotssetyah-i-na-saitah/vstraivanie-na-sait/vstroika-kalendarya-v-strikingly.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img styleName="logo-icon" src={stLogo} width="60px" alt="" />
            </a> */}
          </div>

          <div styleName="website-modal-footer__buttons">
            <CopyToClipboard text={iFrame} onCopy={this.handleCopyToClipboard}>
              <Button type="success" id="my_calendar-website_modal-copy_button">
                <FormattedMessage {...messages.copyCodeButton} />
              </Button>
            </CopyToClipboard>
            <Button type="success" onClick={hideModal}>
              <FormattedMessage {...actionsMessages.closeText} />
            </Button>
          </div>
        </div>
      </ModalDialog>
    );
  }
}

WebsiteModal.propTypes = propTypes;
WebsiteModal.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  locale: makeSelectLocale(),
});

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(WebsiteModal);
