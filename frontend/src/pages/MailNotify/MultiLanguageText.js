import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { Field, Fields } from 'redux-form';
import _ from 'lodash';

import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import {
  makeSelectLangs,
  makeSelectActiveLang,
} from 'containers/ContentEditLangs/selectors';
import { makeSelectUserLanguages } from 'services/api/selectors';

class MultiLanguageText extends React.PureComponent {
  getActiveLanguage = ({ languages, activeLang }) => {
    const languagesArr = _.get(languages, ['input', 'value'], []);
    const activeLangValue = _.get(activeLang, ['input', 'value'], '');

    return languagesArr.includes(activeLangValue)
      ? activeLangValue
      : _.get(languagesArr, '0', '');
  };

  renderLanguageSwitcher = fields => {
    const { languages: languagesField, activeLang: activeLangField } = fields;
    const languages = _.get(languagesField, ['input', 'value'], []);
    const activeLang = this.getActiveLanguage(fields);
    return (
      <SwitchLanguageBadge
        availableLangs={languages}
        activeLang={activeLang}
        onChange={activeLangField.input.onChange}
      />
    );
  };

  renderLanguageSwitcherField = () => (
    <Fields
      names={['languages', 'activeLang']}
      component={this.renderLanguageSwitcher}
    />
  );

  render() {
    const {
      name,
      component,
      langs,
      activeLang,
      meta,
      readOnly,
      disabled,
      ...restProps
    } = this.props;
    const nameWithLang = `${name}[${activeLang}]`;
    const langsEmpty = langs.every(el => !el.length);

    return (
      <Field
        {...restProps}
        name={nameWithLang}
        type="text"
        component={component}
        icon={this.renderLanguageSwitcherField}
        disabled={disabled || readOnly || langsEmpty}
      />
    );
  }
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
  //langs: makeSelectUserLanguages()(state),
}))(MultiLanguageText);
