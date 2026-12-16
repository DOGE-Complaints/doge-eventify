import { makeDuck } from '../storeUtils';

const duck = makeDuck('layout');
const { actionTypesFabric } = duck;

export const {
  LAYOUT_INIT,
  SIDEBAR_SHOW,
  SIDEBAR_HIDE,
  SIDEBAR_ELEMENT_SHOW,
  SIDEBAR_ELEMENT_HIDE,
  HEADER_SHOW,
  HEADER_HIDE,
  HEADER_ELEMENT_SHOW,
  HEADER_ELEMENT_HIDE,
} = actionTypesFabric;
