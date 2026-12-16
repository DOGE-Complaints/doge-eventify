import EventEmitter from 'eventemitter3';

export const eventEmitter = new EventEmitter();

export const events = {
  addNotification(props) {
    eventEmitter.emit('addNotification', props);
  },
};
