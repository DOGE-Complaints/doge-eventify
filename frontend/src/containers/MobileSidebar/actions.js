/**
 *
 * MobileSidebar actions
 */

import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('MobileSidebar');

export const openMobileSidebar = createAction(duck.defineType('OPEN'));
export const closeMobileSidebar = createAction(duck.defineType('CLOSE'));
export const toggleMobileSidebar = createAction(duck.defineType('TOGGLE'));
