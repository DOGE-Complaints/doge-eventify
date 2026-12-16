/**
 * ExportToCalendarModal
 */

import PropTypes from 'prop-types';
import React from 'react';

import ModalDialog from 'components/ModalDialog';
import Icon from 'components/Icon';
import messages from './messages';
import './styles.scss';

const propTypes = {
  hideModal: PropTypes.func.isRequired,
  createIcalDownloadLink: PropTypes.func.isRequired,
  createGoogleCalendarLink: PropTypes.func.isRequired,
};

class ExportToCalendarModal extends React.PureComponent {
  render() {
    return (
      <ModalDialog {...this.props} size="small" titleIntl={messages.modalTitle}>
        <div styleName="buttons-container">
          <button
            styleName="buttons-container__button"
            onClick={() => this.props.createGoogleCalendarLink()}
            type="button"
          >
            <Icon
              name="cal-google"
              color="green"
              fontSize="28px"
              styleName="cal-icon"
            />
            <span styleName="button-label">Google calendar</span>
          </button>
          <a
            href={this.props.createIcalDownloadLink()}
            styleName="buttons-container__button"
            download
          >
            <Icon
              name="apple"
              color="green"
              fontSize="28px"
              styleName="cal-icon"
            />
            <span styleName="button-label">Apple calendar</span>
          </a>
          <a
            href={this.props.createIcalDownloadLink()}
            styleName="buttons-container__button"
            download
          >
            <Icon
              name="outlook"
              color="green"
              fontSize="28px"
              styleName="cal-icon"
            />
            <span styleName="button-label">Outlook calendar</span>
          </a>
        </div>
      </ModalDialog>
    );
  }
}

ExportToCalendarModal.propTypes = propTypes;

export default ExportToCalendarModal;
