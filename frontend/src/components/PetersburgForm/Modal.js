/**
 * PetersburgFormModal
 */

import React from 'react';

import ModalDialog from 'components/ModalDialog';
import FormView from './FormView';
import messages from './messages';

class PetersburgFormModal extends React.PureComponent {
  render() {
    return (
      <ModalDialog
        {...this.props}
        size="mlarge"
        theme="light"
        titleIntl={messages.title}
      >
        <FormView onCancelClick={this.props.hideModal} />
      </ModalDialog>
    );
  }
}

export default PetersburgFormModal;
