/**
 * BlockedIfPublishedAlert Messages
 *
 * This contains all the text for the BlockedIfPublishedAlert component.
 */
import { defineMessages } from 'react-intl';

const addEventMessages = defineMessages({
  blockedBannerPart1: {
    id:
      'eventify.components.BlockedIfPublishedAlert.addEventBlockedBannerPart1',
    defaultMessage:
      "Your event is published.</br>If you want to <b>change it's title, description, tags or images</b> you would need to go through our <b>review</b> process again. This is needed to keep the <b>high quality of the content</b> in our platform.",
  },
  blockedBannerPart2: {
    id:
      'eventify.components.BlockedIfPublishedAlert.addEventBlockedBannerPart2',
    defaultMessage:
      'In order to <b>edit</b> one of those fields you need to <b>unpublish</b> your event first.',
  },
  buttonLabel: {
    id: 'eventify.components.BlockedIfPublishedAlert.unpublishEvent',
    defaultMessage: 'Unpublish event',
  },
});

const editOrganiserMessages = defineMessages({
  blockedBannerPart1: {
    id:
      'eventify.components.BlockedIfPublishedAlert.editOrganiserBlockedBannerPart1',
    defaultMessage:
      "Your profile is published.</br>If you want to <b>change it's title, description, tags or images</b> you would need to go through our <b>review</b> process again. This is needed to keep the <b>high quality of the content</b> in our platform.",
  },
  blockedBannerPart2: {
    id:
      'eventify.components.BlockedIfPublishedAlert.editOrganiserBlockedBannerPart2',
    defaultMessage:
      'In order to <b>edit</b> one of those fields you need to <b>unpublish</b> your profile first.',
  },
  buttonLabel: {
    id: 'eventify.components.BlockedIfPublishedAlert.unpublishProfile',
    defaultMessage: 'Unpublish profile',
  },
});

export { addEventMessages, editOrganiserMessages };
