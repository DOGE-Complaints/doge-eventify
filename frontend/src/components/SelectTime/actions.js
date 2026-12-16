/**
 *
 * SelectTime actions
 */

import React from 'react';
import { events } from 'containers/ModalProvider';

import SelectTime from './SelectTime';
import messages from './messages';

export const showSelectTimeModal = (nodes, checked, onSave, ...props) => {
  events.showModal({
    titleIntl: messages.modalHeader,
    children: ({ hideModal }) => (
      <SelectTime
        nodes={nodes}
        initialChecked={checked}
        onHide={hideModal}
        onSave={onSave}
        {...props}
      />
    ),
  });
};
