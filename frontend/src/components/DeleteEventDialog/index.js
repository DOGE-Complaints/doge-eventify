/**
 *
 * DeleteEventDialog
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';

import { addNotification } from 'core/notifications';
import { eventActions } from 'services/api/actions';
import Button from 'components/Button';
import { Row, Col } from 'components/Grid';
import ModalDialog from 'components/ModalDialog';
import { actionsMessages, notifications } from 'commonMessages';
import messages from './messages';

const propTypes = {
  eventId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  hideModal: PropTypes.func.isRequired,
  deleteEvent: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,

  onDelete: PropTypes.func,
};

class DeleteEventDialog extends React.PureComponent {
  onDelete = () => {
    const { eventId, deleteEvent, onDelete, hideModal } = this.props;

    deleteEvent(eventId).then(() => {
      hideModal();
      if (onDelete) onDelete();
      this.props.notify({
        status: 'success',
        message: <FormattedMessage {...notifications.eventDeleted} />,
        dismissible: true,
        dismissAfter: 5000,
      });
    });
  };

  render() {
    const { hideModal } = this.props;

    return (
      <ModalDialog
        {...this.props}
        size="medium"
        titleIntl={actionsMessages.deleteEvent}
      >
        <div>
          <FormattedHTMLMessage {...messages.deleteEventDialogText} />

          <Row end="xs" style={{ marginTop: 16 }}>
            <Col xs={0}>
              <Button type="warning" onClick={this.onDelete}>
                <FormattedMessage {...actionsMessages.pleaseDelete} />
              </Button>
            </Col>
            <Col xs={0}>
              <Button type="info" onClick={hideModal}>
                <FormattedMessage {...actionsMessages.cancelText} />
              </Button>
            </Col>
          </Row>
        </div>
      </ModalDialog>
    );
  }
}

DeleteEventDialog.propTypes = propTypes;

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
    deleteEvent: eventId => dispatch(eventActions.delete(eventId)),
  };
}

export default connect(null, mapDispatchToProps)(DeleteEventDialog);
