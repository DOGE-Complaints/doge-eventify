/**
 *
 * EditTagForm
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { createStructuredSelector, createSelector } from 'reselect';
import { connect } from 'react-redux';
import { reduxForm, Field } from 'redux-form';
import _ from 'lodash';

import { actionsMessages, words, phrases } from 'commonMessages';
import langs from 'constants/langs';
import Translate from 'containers/Translate';
import {
  makeSelectUserLanguages,
  makeSelectTags,
} from 'services/api/selectors';
import InputText from 'components/InputText/render';
import Spoiler from 'components/Spoiler';
import Form from 'components/Form';
import Select from 'components/Select/render';
import FormControl from 'components/FormControl';
import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import { FormButtons, FormButton, FormAddLangBtn } from './components';

const allLangs = _.map(langs.all(), 'code');

const propTypes = {
  handleSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  userLanguages: PropTypes.arrayOf(PropTypes.string).isRequired,
  tag: PropTypes.object,
};
const defaultProps = {
  tag: null,
};

class EditTagForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      activeLang: _.first(this.props.userLanguages) || '',
      extraLangs: [],
    };
  }

  onChangeActiveLanguage = activeLang => {
    this.setState({
      activeLang,
    });
  };

  onClickAddLanguage = e => {
    this.setState({
      extraLangs: [...this.state.extraLangs, e.target.value],
    });
  };

  getAllTranslationLangs = () => {
    const { tag, userLanguages } = this.props;
    const { extraLangs } = this.state;
    const tagTranslationLangs = _.isObject(tag)
      ? _.keys(_.get(tag, 'title', {}))
      : [];
    return _.uniq([...userLanguages, ...extraLangs, ...tagTranslationLangs]);
  };

  renderStaticLanguageSwitcher = lang => (
    <SwitchLanguageBadge
      availableLangs={[lang]}
      activeLang={lang}
      onChange={_.noop}
    />
  );

  renderLanguageSwitcher = () => {
    const { activeLang } = this.state;

    return (
      <SwitchLanguageBadge
        availableLangs={this.getAllTranslationLangs()}
        activeLang={activeLang}
        onChange={this.onChangeActiveLanguage}
      />
    );
  };

  render() {
    const {
      tag,
      parentOptions,
      onCancel,
      handleSubmit,
      submitting,
    } = this.props;
    const { activeLang } = this.state;
    const translationLangs = this.getAllTranslationLangs();

    return (
      <Form onSubmit={handleSubmit}>
        <FormControl labelIntlMessage={phrases.tagName} withStar>
          <Field
            name={`title.${activeLang}`}
            icon={this.renderLanguageSwitcher()}
            component={InputText}
            disabled={submitting}
          />
        </FormControl>

        <FormControl labelIntlMessage={phrases.noParent} withStar>
          <Field
            name="parentId"
            options={parentOptions}
            placeholder="No parent"
            component={Select}
            simpleValue
            highlight={false}
            optionRenderer={({ translation, label }) => translation || label}
            clearable
            disabled={submitting}
          />
        </FormControl>

        <FormControl labelIntlMessage={words.translations} withStar>
          {translationLangs.map(lang => (
            <FormControl key={lang}>
              <Field
                name={`title.${lang}`}
                component={InputText}
                icon={this.renderStaticLanguageSwitcher(lang)}
                disabled={submitting}
              />
            </FormControl>
          ))}
        </FormControl>

        <Spoiler heading="Add language">
          <div style={{ maxHeight: 200 }}>
            {_.without(allLangs, ...translationLangs).map(lang => (
              <FormAddLangBtn
                type="button"
                key={lang}
                onClick={this.onClickAddLanguage}
                value={lang}
                disabled={submitting}
              >
                {lang}
              </FormAddLangBtn>
            ))}
          </div>
        </Spoiler>

        <FormButtons>
          <FormButton
            type="success"
            onClick={handleSubmit}
            disabled={submitting}
          >
            <FormattedMessage {...actionsMessages.saveText} />
          </FormButton>

          <FormButton
            type="info"
            onClick={onCancel}
            disabled={submitting}
          >
            <FormattedMessage {...actionsMessages.cancelText} />
          </FormButton>
        </FormButtons>
      </Form>
    );
  }
}

EditTagForm.propTypes = propTypes;
EditTagForm.defaultProps = defaultProps;

const parentSelectboxOptionsSelector = createSelector(
  makeSelectTags(),
  tags => [
    { label: 'No parent', value: null },
    ..._.map(tags, ({ id, title }) => ({
      ...title,
      value: id,
      translation: <Translate value={title} />,
      label: _.get(title, 'en', _.first(_.keys(title))),
    })),
  ],
);

const mapStateToProps = createStructuredSelector({
  userLanguages: makeSelectUserLanguages(),
  parentOptions: parentSelectboxOptionsSelector,
});

export default connect(mapStateToProps)(
  reduxForm({ form: 'edit-tag' })(EditTagForm),
);
