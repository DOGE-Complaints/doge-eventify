import { withProps } from 'recompose';

import Modal from './Modal';
import Button from './Button';
import CreateProfileWizard from './CreateProfileWizard';
import CreateEventWizard from './CreateEventWizard';

export const CreateProfileModal = withProps({
  wizardComponent: CreateProfileWizard,
})(Modal);

export const CreateProfileButton = withProps({
  modalComponent: CreateProfileModal,
})(Button);

export const CreateEventModal = withProps({
  wizardComponent: CreateEventWizard,
})(Modal);

export const CreateEventButton = withProps({
  modalComponent: CreateEventModal,
  isAddEventButton: true,
})(Button);

export { CreateProfileWizard, CreateEventWizard };
