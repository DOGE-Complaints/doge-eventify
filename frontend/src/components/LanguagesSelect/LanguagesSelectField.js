/**
 * LanguagesSelectField
 */

import PropTypes from 'prop-types';

import React from 'react';
import { Field } from 'redux-form';
import Immutable from 'seamless-immutable';
import { isArray } from 'lodash';

import langs from 'constants/langs';
import renderSelect from 'components/Select/render';

// All available languages options
const allLangs = langs.all();

const formatValue = (value = []) => (isArray(value) ? value.join(',') : '');
const parseValue = (value = '') =>
  Immutable.from(value.split(',').filter(v => v.length));

function LanguagesSelect({ name, multi, ...restProps }) {
  const type = multi ? 'select-multiple' : 'select';
  return (
    <Field
      {...restProps}
      component={renderSelect}
      format={formatValue}
      parse={parseValue}
      options={allLangs}
      valueKey="code"
      labelKey="local"
      multi={multi}
      name={name}
      type={type}
      searchable
    />
  );
}

LanguagesSelect.propTypes = {
  name: PropTypes.string,
  multi: PropTypes.bool,
};

LanguagesSelect.defaultProps = {
  multi: true,
  name: 'languages',
};

export default LanguagesSelect;
