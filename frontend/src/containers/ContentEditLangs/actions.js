/**
 *
 * ContentEditLangs actions
 */

import { createAction } from 'redux-actions';
import createReduxDuck from 'utils/reduxUtils';

const duck = createReduxDuck('ContentEditLangs');

export const changeActiveLang = createAction(
  duck.defineType('ACTIVE_LANG_CHANGE'),
  lang => lang,
);

export const addLang = createAction(duck.defineType('LANG_ADD'), lang => lang);

export const removeLang = createAction(
  duck.defineType('LANG_REMOVE'),
  lang => lang,
);

export const changeLangs = createAction(
  duck.defineType('LANGS_CHANGE'),
  langs => langs,
);
