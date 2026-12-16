/**
 *
 * Translate
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';
import newLine2br from 'utils/newLine2br';
import Highlighter from 'react-highlight-words';

import EvtConfig from 'core/evt-config';
import { makeSelectLocale } from 'services/intl';
import { makeSelectUserLanguages } from 'services/api/selectors';
import getTranslation from './getTranslation';

const propTypes = {
  value: PropTypes.object.isRequired,
  interfaceLanguage: PropTypes.string.isRequired,
  userLanguages: PropTypes.array,
  multiLine: PropTypes.bool,
  multiLineParams: PropTypes.shape({
    insertBr: PropTypes.bool,
    tag: PropTypes.string,
  }),
  truncate: PropTypes.bool,
  truncateLength: PropTypes.number,
  children: PropTypes.func,
  highlight: PropTypes.bool,
  highlightString: PropTypes.string,
  highlightProps: PropTypes.object,
};

const defaultProps = {
  userLanguages: [EvtConfig.intl.defaultLocale],
  multiLine: false,
  multiLineParams: {
    insertBr: true,
    tag: 'span',
  },
  truncate: false,
  truncateLength: 50,
  children: null,
  highlight: false,
  highlightString: null,
  highlightProps: {
    highlightTag: 'b',
  },
};

export class Translate extends React.PureComponent {
  render() {
    const {
      value: originalValue,
      interfaceLanguage,
      userLanguages,
      multiLine,
      multiLineParams,
      truncate,
      truncateLength,
      children,
      highlight,
      highlightString,
      highlightProps,
    } = this.props;

    const value = _.omitBy(originalValue, _.isNil);
    const finalUserLanguages = [
      interfaceLanguage,
      ..._.without(userLanguages, interfaceLanguage),
    ];
    const rawTranslation = getTranslation(value, finalUserLanguages);
    const translation = truncate
      ? _.truncate(rawTranslation, { length: truncateLength })
      : rawTranslation;
    const text = multiLine
      ? newLine2br(translation, multiLineParams)
      : translation;

    if (_.isFunction(children)) return children(text);

    if (highlight && highlightString) {
      return (
        <Highlighter
          {...highlightProps}
          textToHighlight={text}
          searchWords={[highlightString]}
        />
      );
    }
    return <span>{text}</span>;
  }
}

Translate.propTypes = propTypes;
Translate.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  userLanguages: makeSelectUserLanguages(),
  interfaceLanguage: makeSelectLocale(),
});

export default connect(mapStateToProps)(Translate);
