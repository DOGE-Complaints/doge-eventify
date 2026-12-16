/**
 *
 * ActiveLangSwitch
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';

import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import { changeActiveLang } from './actions';
import { makeSelectLangs, makeSelectActiveLang } from './selectors';

function ActiveLangSwitch({ langs, activeLang, onChange, ...restProps }) {
  return (
    <SwitchLanguageBadge
      {...restProps}
      availableLangs={langs}
      activeLang={activeLang}
      onChange={onChange}
    />
  );
}

ActiveLangSwitch.propTypes = {
  langs: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
  activeLang: PropTypes.string,
};

ActiveLangSwitch.defaultProps = {
  activeLang: '',
};

const langsSelector = makeSelectLangs();
const activeLangSelector = makeSelectActiveLang();

export default connect(
  state => ({
    langs: langsSelector(state),
    activeLang: activeLangSelector(state),
  }),
  dispatch => ({
    onChange: lang => {
      dispatch(changeActiveLang(lang));
    },
  }),
)(ActiveLangSwitch);
