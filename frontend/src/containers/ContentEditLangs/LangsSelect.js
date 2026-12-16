/**
 *
 * LangsSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';

import LanguagesSelect from 'components/LanguagesSelect';
import { makeSelectLangs } from './selectors';
import { changeLangs } from './actions';

function LangsSelect({ value, onChange, disabled, readOnly }) {
  return (
    <LanguagesSelect
      name="contentEditLangsSelect"
      onChange={onChange}
      value={value}
      disabled={disabled || readOnly}
      simpleValue
      multi
    />
  );
}

LangsSelect.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

const parseValue = value => (value ? value.split(',') : []);
const formatValue = (value = []) => value.join(',');

const langsSelector = makeSelectLangs();
const valueSelector = createSelector(
  state => langsSelector(state),
  langs => formatValue(langs),
);

export default connect(
  state => ({
    value: valueSelector(state),
  }),
  dispatch => ({
    onChange: value => dispatch(changeLangs(parseValue(value))),
  }),
)(LangsSelect);
