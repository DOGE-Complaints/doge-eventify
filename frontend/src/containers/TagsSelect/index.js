/**
 *
 * TagsSelect
 */

import PropTypes from 'prop-types';

import React from 'react';
import { createSelector } from 'reselect';
import { connect } from 'react-redux';
import blacklist from 'blacklist';
import _ from 'lodash';

import Select from 'components/Select';
import { tagActions } from 'services/api/actions';
import {
  makeSelectTags,
  makeSelectUserLanguages,
} from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';

const propTypes = {
  tags: PropTypes.object,
  options: PropTypes.array,
  translateKey: PropTypes.string,
  locale: PropTypes.string.isRequired,
  loadTags: PropTypes.func.isRequired,
  createTag: PropTypes.func.isRequired,
};

const defaultProps = {
  tags: {},
  options: [],
  translateKey: 'en',
};

export class TagsSelect extends React.PureComponent {
  UNSAFE_componentWillMount() {
    this.props.loadTags();
  }

  newOptionCreator = ({ label, labelKey, valueKey }) => {
    const { locale } = this.props;
    return {
      [labelKey]: label,
      [valueKey]: label,
      title: { [locale]: label },
    };
  };

  render() {
    const { tags, options, ...restProps } = this.props;
    const restSelectProps = blacklist(restProps, 'createTag', 'loadTags');
    return (
      <Select
        {...restSelectProps}
        options={options}
        isLoading={!tags}
        newOptionCreator={this.newOptionCreator}
        searchable
        creatable
        multi
      />
    );
  }
}

TagsSelect.propTypes = propTypes;
TagsSelect.defaultProps = defaultProps;

const getTranslateKey = (value, languages) => {
  const valueLanguages = Object.keys(value);
  const matchedLanguages = _.intersection(languages, valueLanguages);
  return matchedLanguages.length ? matchedLanguages[0] : valueLanguages[0];
};

const optionsSelector = createSelector(
  makeSelectTags(),
  makeSelectLocale(),
  makeSelectUserLanguages(),
  (tags, interfaceLang, userLangs) => {
    const languages = _.uniq([interfaceLang, ...userLangs]);
    return Object.keys(tags)
      .filter(key => _.has(tags[key], 'title'))
      .map(key => {
        const tag = tags[key];
        const titleTranslateLang = getTranslateKey(tag.title, languages);
        const label = tag.title[titleTranslateLang];
        return {
          ...tag,
          translateValue: tag.title,
          value: tag.id,
          label,
        };
      })
      .sort((a, b) => {
        const aLabel = a.label.toUpperCase();
        const bLabel = b.label.toUpperCase();
        if (aLabel > bLabel) return 1;
        if (aLabel < bLabel) return -1;
        return 0;
      });
  },
);

function mapStateToProps(state) {
  return {
    tags: makeSelectTags()(state),
    locale: makeSelectLocale()(state),
    options: optionsSelector(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    loadTags: () => dispatch(tagActions.load()),
    createTag: title => dispatch(tagActions.create(title)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(TagsSelect);
