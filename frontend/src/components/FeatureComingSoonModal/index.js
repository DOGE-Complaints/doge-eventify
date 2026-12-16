/**
 * FeatureComingSoonModal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedHTMLMessage } from 'react-intl';

import ModalDialog from 'components/ModalDialog';
import messages from './messages';
import './styles.scss';

const propTypes = {
  content: PropTypes.node,
};

const defaultProps = {
  content: null,
};

class FeatureComingSoonModal extends React.PureComponent {
  render() {
    const { content } = this.props;
    return (
      <ModalDialog
        {...this.props}
        size="small"
        titleIntl={messages.modalTitle}
        withButtons
      >
        {content || (
          <div>
            <FormattedHTMLMessage {...messages.defaultMessage} />
          </div>
        )}
      </ModalDialog>
    );
  }
}

FeatureComingSoonModal.propTypes = propTypes;
FeatureComingSoonModal.defaultProps = defaultProps;

export default FeatureComingSoonModal;
