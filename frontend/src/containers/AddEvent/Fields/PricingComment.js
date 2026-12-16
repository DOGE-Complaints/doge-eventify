import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { Field } from 'redux-form';

import renderTextarea from 'components/Textarea/render';
import {
  makeSelectLangs,
  makeSelectActiveLang,
} from 'containers/ContentEditLangs/selectors';

function MultiLanguageText({ langs, activeLang, disabled, ...restProps }) {
  const nameWithLang = `pricingComment[${activeLang}]`;
  const langEmpty = langs.every(el => !el.length);

  return (
    <Field
      {...restProps}
      minRows={4}
      name={nameWithLang}
      type="text"
      component={renderTextarea}
      disabled={disabled || langEmpty}
    />
  );
}

MultiLanguageText.propTypes = {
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
