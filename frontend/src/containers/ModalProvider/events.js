import eventEmitter from './eventEmitter';

export const showModal = props => eventEmitter.emit('showModal', props);
