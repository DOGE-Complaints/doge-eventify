import { connect } from 'react-redux';
import { compose, lifecycle, withProps, setDisplayName } from 'recompose';

import NotificationsSystem from './NotificationsSystem';
import { addNotification } from './actions';
import { eventEmitter } from './events';
import { notificationsSelector } from './selectors';
import theme from './theme';

function mapStateToProps(state) {
  return {
    notifications: notificationsSelector(state),
  };
}

export default compose(
  connect(mapStateToProps),
  withProps({
    theme,
  }),
  lifecycle({
    UNSAFE_componentWillMount() {
      const { dispatch } = this.props;
      eventEmitter.on('addNotification', props =>
        dispatch(addNotification(props)),
      );
    },
    componentWillUnmount() {
      eventEmitter.removeListener('addNotification');
    },
  }),
  setDisplayName('NotificationsProvider'),
)(NotificationsSystem);
