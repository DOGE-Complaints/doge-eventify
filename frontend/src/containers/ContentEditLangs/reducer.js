/**
 *
 * ContentEditLangs reducer
 */

import Immutable from 'seamless-immutable';
import { handleActions } from 'redux-actions';
import { without, first } from 'lodash';

import EvtConfig from 'core/evt-config';

import { addLang, removeLang, changeLangs, changeActiveLang } from './actions';

const initialState = Immutable.from({
  langs: [EvtConfig.intl.defaultLocale],
  activeLang: EvtConfig.intl.defaultLocale,
});

const addEventReducer = handleActions(
  {
    [changeActiveLang]: (state, action) => {
      const newActiveLang = action.payload;
      if (state.langs.includes(newActiveLang)) {
        return Immutable.set(state, 'activeLang', newActiveLang);
      }
      return state;
    },
    [addLang]: (state, action) => {
      const lang = action.payload;
      if (!state.langs.includes(lang)) {
        return Immutable.merge(state, {
          langs: [...state.langs, action.payload],
        });
      }
      return state;
    },
    [removeLang]: (state, action) => {
      const lang = action.payload;
      if (state.langs.includes(lang)) {
        const newLangs = without(state.langs, lang);
        const newActiveLang =
          lang === state.activeLang ? first(newLangs) : state.activeLang;

        return Immutable.merge(state, {
          langs: newLangs,
          activeLang: newActiveLang,
        });
      }
      return state;
    },
    [changeLangs]: (state, action) => {
      const langs = action.payload;
      const activeLang = langs.includes(state.activeLang)
        ? state.activeLang
        : first(langs);

      return Immutable.merge(state, {
        langs,
        activeLang,
      });
    },
  },
  initialState,
);

export default addEventReducer;
