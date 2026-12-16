/**
 * LanguagesSelect
 */

import React from 'react';

import Select from 'components/Select';
import langs from 'constants/langs';

// All available languages options
const allLangs = langs.all();

function LanguagesSelect(props) {
  return (
    <Select
      {...props}
      options={allLangs}
      valueKey="code"
      labelKey="local"
      searchable
      simpleValue
    />
  );
}

LanguagesSelect.propTypes = {};
LanguagesSelect.defaultProps = {};

export default LanguagesSelect;
