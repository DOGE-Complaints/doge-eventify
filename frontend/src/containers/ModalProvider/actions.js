/**
 *
 * ModalProvider actions
 */

import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('ModalProvider');

export const showModal = createAction(duck.defineType('SHOW'));
export const hideModal = createAction(duck.defineType('HIDE'));
export const hideAllModals = createAction(duck.defineType('HIDE_ALL'));
export const hideLastModal = createAction(duck.defineType('HIDE_LAST'));
