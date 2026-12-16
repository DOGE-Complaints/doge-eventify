import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';
import shortId from 'shortid';

import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import ModalDialog from 'components/ModalDialog';
import messages from '../messages';

import '../styles.scss';

class SendToReviewDialog extends React.PureComponent {
  handleProceedClick = () => {
    const { hideModal, onProceed } = this.props;
    onProceed();
    hideModal();
  };

  handleReviewClick = () => {
    const { hideModal, onStayAtForm } = this.props;
    onStayAtForm();
    hideModal();
  };

  render() {
    const { style, hideModal, intl: { formatMessage } } = this.props;
    const list = formatMessage(messages.sendToReviewDialogList);
    const listItems = list.split('|');

    return (
      <ModalDialog hideModal={hideModal} style={style} size="medium">
        <p>
          <FormattedMessage {...messages.sendToReviewDialogDescPart1} />
        </p>
        <p>
          <FormattedMessage {...messages.sendToReviewDialogDescPart2} />
        </p>
        <ol>
          {listItems.map(item => <li key={shortId.generate()}>{item}</li>)}
        </ol>
        <p>
          <FormattedMessage {...messages.sendToReviewDialogDescPart3} />
        </p>

        <Row end="xs" styleName="review-dialog__buttons-row">
          <Col auto styleName="review-dialog__column">
            <Button type="success" onClick={this.handleReviewClick}>
              <FormattedMessage {...messages.iWantToReviewMyDescription} />
            </Button>
          </Col>
          <Col auto styleName="review-dialog__column">
            <Button type="info" onClick={this.handleProceedClick}>
              <FormattedMessage {...messages.everythingIsInOrder} />
            </Button>
          </Col>
        </Row>
      </ModalDialog>
    );
  }
}

SendToReviewDialog.propTypes = {
  onProceed: PropTypes.func.isRequired,
  onStayAtForm: PropTypes.func.isRequired,
  intl: intlShape.isRequired,
  hideModal: PropTypes.func.isRequired,
  style: PropTypes.object,
};

SendToReviewDialog.defaultProps = {
  style: null,
};

export default injectIntl(SendToReviewDialog);
