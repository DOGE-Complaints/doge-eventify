/**
 * ImagesCropModal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';

import Modal from 'components/Modal';
import { Row, Col } from 'components/Grid';
import Button from 'components/Button';
import { actionsMessages } from 'commonMessages';
import ImagesCrop from './ImagesCrop';
import messages from './messages';
import './styles.scss';

const propTypes = {
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  onSave: PropTypes.func.isRequired,
  hideModal: PropTypes.func.isRequired,
  initialValue: PropTypes.object,
  show: PropTypes.bool,
};

const defaultProps = {
  show: false,
  initialValue: null,
};

class ImagesCropModal extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      cropData: this.props.initialValue,
    };
  }
  handleCropChange = cropData => {
    this.setState({
      cropData,
    });
  };

  handleSave = () => {
    this.props.onSave({
      id: this.props.id,
      cropData: this.state.cropData,
    });
  };

  render() {
    const { show, hideModal, ...restProps } = this.props;
    return (
      <Modal
        titleIntl={messages.dialogTitle}
        show={show}
        hideModal={hideModal}
        size="large"
      >
        <div styleName="modal__inner">
          <ImagesCrop {...restProps} onChange={this.handleCropChange} />
          <div styleName="modal-footer">
            <Row end="xs">
              <Col xs={6} sm={2}>
                <Button type="success" onClick={this.handleSave} wide>
                  <FormattedMessage {...actionsMessages.saveText} />
                </Button>
              </Col>
              <Col xs={6} sm={2}>
                <Button type="info" onClick={hideModal} wide>
                  <FormattedMessage {...actionsMessages.cancelText} />
                </Button>
              </Col>
            </Row>
          </div>
        </div>
      </Modal>
    );
  }
}

ImagesCropModal.propTypes = propTypes;
ImagesCropModal.defaultProps = defaultProps;

export default ImagesCropModal;
