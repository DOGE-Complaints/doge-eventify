import { createSelector } from 'reselect';

/**
 * Direct selector to the contentEditLangs state domain
 */
const selectContentEditLangsDomain = () => state => state.contentEditLangs;

/**
 * Other specific selectors
 */

const makeSelectLangs = () =>
  createSelector(selectContentEditLangsDomain(), domain => domain.langs);

const makeSelectActiveLang = () =>
  createSelector(selectContentEditLangsDomain(), domain => domain.activeLang);

export default selectContentEditLangsDomain;
export { makeSelectLangs, makeSelectActiveLang };
