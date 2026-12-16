/**
 * ContactsPrivacyDialog
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { createStructuredSelector } from 'reselect';
import { makeSelectLocale } from 'services/intl';

import ModalDialog from 'components/ModalDialog';
import Button from 'components/Button';
import { actionsMessages, phrases } from 'commonMessages';
import contactsEngSrc from './img/contacts_eng.gif';
import contactsRuSrc from './img/contacts_ru.gif';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  locale: PropTypes.string.isRequired,
};

function ContactsPrivacyDialog({ hideModal, locale, ...rest }) {
  const localeImg = locale === 'ru' ? contactsRuSrc : contactsEngSrc;

  return (
    <ModalDialog
      {...rest}
      titleIntl={phrases.dearFriend}
      hideModal={hideModal}
      size="xmedium"
      theme="light"
      titleCentred
    >
      <div styleName="dialog-container">
        <FormattedHTMLMessage {...messages.learnAboutPrivacyText} />
        <img src={localeImg} alt="" styleName="example-gif" />
        <Button
          type="success"
          onClick={hideModal}
          styleName="dialog-button"
          size="medium"
        >
          <FormattedMessage {...actionsMessages.gotIt} />
        </Button>
      </div>
    </ModalDialog>
  );
}

ContactsPrivacyDialog.propTypes = propTypes;

const mapStateToProps = createStructuredSelector({
  locale: makeSelectLocale(),
});

export default connect(mapStateToProps, null)(ContactsPrivacyDialog);
