import styles from './styles.scss';

// media breakpoint - small screen min width
const smallScreenMin = 768;

// default className for NotificationsSystem component
const notificationsSystemClassName = styles['notifications-system'];

// default className for NotificationsContainer component
const notificationsContainerClassName = {
  main: styles['notifications-container'],
  position: function position(_position) {
    return styles[`notifications-container--${_position}`];
  },
};

// default transition for Notification component
const notificationsContainerTransition = {
  enterTimeout: 500,
  leaveTimeout: 900,
  name: {
    enter: styles['notification-wrapper-enter'],
    leave: styles['notification-wrapper-leave'],
  },
};

// default className for Notification component
const notificationClassName = {
  main: `evt-notification ${styles.notification}`,
  wrapper: styles['notification-wrapper'],
  meta: styles['notification-meta'],
  title: styles['notification-title'],
  message: styles['notification-message'],
  icon: `${styles['notification-icon']}`,
  imageContainer: styles['notification-image-container'],
  image: styles['notification-image'],
  status: function status(_status) {
    return styles[`notification--${_status}`];
  },
  dismissible: styles['notification--dismissible'],
  buttons: function buttons(count) {
    if (count === 0) {
      return '';
    } else if (count === 1) {
      return styles['notification--buttons-1'];
    } else if (count === 2) {
      return styles['notification--buttons-2'];
    }
    return styles['notification-buttons'];
  },
  closeButtonContainer: styles['notification-close-button-container'],
  closeButton: `ei-icon ei-cross-bold ${styles['notification-close-button']}`,
  button: styles['notification-button'],
  buttonText: styles['notification-button-text'],
};

export default {
  smallScreenMin,
  notificationsSystem: {
    className: notificationsSystemClassName,
  },
  notificationsContainer: {
    className: notificationsContainerClassName,
    transition: notificationsContainerTransition,
  },
  notification: {
    className: notificationClassName,
  },
};
