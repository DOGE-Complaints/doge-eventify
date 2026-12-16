import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { makeSelectUserLanguages } from 'services/api/selectors';
import { makeSelectLocale } from 'services/intl';
import getTranslation from './getTranslation';

export default function withTranslate(WrappedComponent, options = {}) {
  const { translatePropName = 'translate' } = options;

  class WithTranslate extends React.PureComponent {
    translate = value => {
      const { userLanguages, interfaceLanguage } = this.props;
      const finalUserLanguages = [
        interfaceLanguage,
        ..._.without(userLanguages, interfaceLanguage),
      ];

      return getTranslation(value, finalUserLanguages);
    };

    render() {
      const props = {
        ...this.props,
        [translatePropName]: this.translate,
      };
      return <WrappedComponent {...props} />;
    }
  }

  const wrappedComponentName =
    WrappedComponent.displayName || WrappedComponent.name || 'Component';

  WithTranslate.displayName = `withTranslate(${wrappedComponentName})`;
  WithTranslate.propTypes = {
    interfaceLanguage: PropTypes.string.isRequired,
    userLanguages: PropTypes.array,
  };
  WithTranslate.defaultProps = {
    userLanguages: [],
  };

  return connect(
    createStructuredSelector({
      userLanguages: makeSelectUserLanguages(),
      interfaceLanguage: makeSelectLocale(),
    }),
  )(WithTranslate);
}
