/**
 *
 * DuplicateEventDialog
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
  duplicateEvent: PropTypes.func.isRequired,
  notify: PropTypes.func.isRequired,

  onDuplicate: PropTypes.func,
};

const defaultProps = {
  onDuplicate: null,
};

class DuplicateEventDialog extends React.PureComponent {
  onDuplicate = () => {
    const { eventId, duplicateEvent, onDuplicate, hideModal } = this.props;
    hideModal();
    duplicateEvent(eventId).then(() => {
      if (onDuplicate) onDuplicate();
      this.props.notify({
        status: 'success',
        message: <FormattedMessage {...notifications.eventDuplicated} />,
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
        titleIntl={actionsMessages.duplicateEvent}
      >
        <div>
          <FormattedHTMLMessage {...messages.duplicateEventDialogText} />

          <Row end="xs" style={{ marginTop: 16 }}>
            <Col xs={0}>
              <Button type="success" onClick={this.onDuplicate}>
                <FormattedMessage {...actionsMessages.yesProceed} />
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

DuplicateEventDialog.propTypes = propTypes;
DuplicateEventDialog.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
    duplicateEvent: eventId => dispatch(eventActions.duplicate(eventId)),
  };
}

export default connect(null, mapDispatchToProps)(DuplicateEventDialog);
