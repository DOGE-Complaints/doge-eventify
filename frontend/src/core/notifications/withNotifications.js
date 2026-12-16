import { connect } from 'react-redux';
import { compose, wrapDisplayName } from 'recompose';

import {
  addNotification,
  removeNotification,
  updateNotification,
} from './actions';

export default compose(
  wrapDisplayName('withNotifications'),
  connect(null, { addNotification, removeNotification, updateNotification }),
);
