import { createAction } from 'redux-actions';
import _ from 'lodash';

import { makeDuck } from './storeUtils';

const duck = makeDuck();
const { actionTypesFabric } = duck;

export const {
  INSTANCE_REGISTER,
  INSTANCE_UNREGISTER,
  INSTANCE_INIT,
} = actionTypesFabric;

export const registerInstance = createAction(INSTANCE_REGISTER);
export const unregisterInstance = createAction(INSTANCE_UNREGISTER);
export const initInstance = createAction(
  INSTANCE_INIT,
  payload => _.omit(payload, ['instance']),
  payload => _.pick(payload, ['instance']),
);
