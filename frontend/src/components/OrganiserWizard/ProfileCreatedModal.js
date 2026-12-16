import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';

import { actionsMessages } from 'commonMessages';
import Button from 'components/Button';
import ModalDialog from 'components/ModalDialog';
import { profileCreatedModal as messages } from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
};

const defaultProps = {};

function ProfileCreatedModal(props) {
  const { hideModal } = props;

  return (
    <ModalDialog {...props} size="small" titleIntl={messages.title}>
      <FormattedMessage {...messages.caption} />

      <div styleName="footer-buttons">
        <div styleName="footer-buttons__item footer-buttons__item--xs-wide footer-buttons__item--end">
          <Button type="success" onClick={hideModal} inheritStyle wide>
            <FormattedMessage {...actionsMessages.ok} />
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}

ProfileCreatedModal.propTypes = propTypes;
ProfileCreatedModal.defaultProps = defaultProps;

export default ProfileCreatedModal;
