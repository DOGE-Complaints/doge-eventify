import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { Field } from 'redux-form';
import { has } from 'lodash';

import {
  makeSelectLangs,
  makeSelectActiveLang,
} from 'containers/ContentEditLangs/selectors';

function MultiLanguageText(props) {
  const {
    name,
    component,
    langs,
    activeLang,
    meta,
    readOnly,
    disabled,
    ...restProps
  } = props;
  const nameWithLang = `${name}[${activeLang}]`;
  const langsEmpty = langs.every(el => !el.length);

  return (
    <Field
      {...restProps}
      name={nameWithLang}
      type="text"
      component={component}
      disabled={disabled || readOnly || langsEmpty}
    />
  );
}

MultiLanguageText.propTypes = {
  name: PropTypes.string.isRequired,
  component: PropTypes.func.isRequired,
  langs: PropTypes.array.isRequired,
  activeLang: PropTypes.string,
};

MultiLanguageText.defaultProps = {
  activeLang: '',
};

export default connect(state => ({
  activeLang: makeSelectActiveLang()(state),
  langs: makeSelectLangs()(state),
}))(MultiLanguageText);
