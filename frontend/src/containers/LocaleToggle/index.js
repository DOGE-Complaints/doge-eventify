/**
 *
 * LocaleToggle
 */

import React from 'react';
import { connect } from 'react-redux';

import LocaleSelectMenu from 'components/LocaleSelectMenu';
import { openModal } from 'containers/UserLanguagesSelectContainer/actions';
import { makeSelectUserLanguages } from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';

function mapStateToProps(state) {
  return {
    currentLocale: makeSelectLocale()(state),
    userLanguages: makeSelectUserLanguages()(state),
  };
}

export function mapDispatchToProps(dispatch) {
  return {
    onClick: () => dispatch(openModal()),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(LocaleSelectMenu);
