/**
 *
 * UserLanguagesSelectContainer
 */

import React from 'react';
import { connect } from 'react-redux';
import { goBack } from 'core/router';
import { createSelector } from 'reselect';
import _ from 'lodash';

import { Modal, View } from 'components/UserLanguagesSelect';
import { loadMessagesAndChangeLocale, makeSelectLocale } from 'services/intl';
import getAllLangs from 'utils/browserLang';
import { makeSelectUserLanguages } from 'services/api/selectors';
import { changeUserLanguages, updateUserProfile } from 'services/api/actions';
import { appLocales } from '../../i18n';
import { makeSelectModalOpen } from './selectors';
import { openModal, closeModal } from './actions';

const getDefaultLanguages = () => {
  const browserLangs = getAllLangs();
  return _.sortBy(_.uniq([...browserLangs, ...appLocales]));
};
const defaultLocales = getDefaultLanguages();

const selectedLocalesSelector = createSelector(
  makeSelectUserLanguages(),
  selectedLanguages => selectedLanguages,
);

const mapStateToProps = state => ({
  defaultLocales,
  modalOpen: makeSelectModalOpen()(state),
  selectedLocales: selectedLocalesSelector(state),
  interfaceLocale: makeSelectLocale()(state),
});

function mapDispatchToProps(dispatch) {
  return {
    onChangeInterfaceLocale: locale =>
      dispatch(loadMessagesAndChangeLocale(locale)),
    onChangeSelectedLocales: locales => dispatch(changeUserLanguages(locales)),
    openModal: () => dispatch(openModal()),
    closeModal: () => dispatch(closeModal()),
    goBack: () => dispatch(goBack()),
    onSave: newData => dispatch(updateUserProfile(newData)),
  };
}

export const UserLanguagesSelectModal = connect(
  mapStateToProps,
  mapDispatchToProps,
)(Modal);
export const UserLanguagesSelectView = connect(
  mapStateToProps,
  mapDispatchToProps,
)(View);
