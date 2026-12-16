/**
 *
 * UserLanguagesSelectContainer actions
 */

import { createAction } from 'redux-actions';

import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('UserLanguagesSelect');

export const openModal = createAction(duck.defineType('MODAL_OPEN'));
export const closeModal = createAction(duck.defineType('MODAL_CLOSE'));
