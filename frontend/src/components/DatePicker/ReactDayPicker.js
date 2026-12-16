import React from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { compose, mapProps } from 'recompose';
import DayPicker, { DateUtils } from 'react-day-picker';
import LocaleUtils from 'react-day-picker/moment';
import _ from 'lodash';

import { makeSelectLocale } from 'services/intl';
import Navbar from './Navbar';
import MobileNavBar from './MobileNavBar';
import styles from './styles.scss';

const invertedStyles = _.invert(styles);

export const getNormalizedModifiers = modifiers =>
  _.transform(
    modifiers,
    (result, value, key) => {
      /* eslint-disable no-param-reassign */
      result[_.get(invertedStyles, key, key)] = value;
      /* eslint-enable no-param-reassign */
    },
    {},
  );

export const getScopedModifiers = modifiers =>
  _.transform(
    modifiers,
    (result, value, key) => {
      /* eslint-disable no-param-reassign */
      result[_.get(styles, key, key)] = value;
      /* eslint-enable no-param-reassign */
    },
    {},
  );

export { DateUtils };

export default compose(
  connect(createStructuredSelector({ locale: makeSelectLocale() })),
  mapProps(ownProps => {
    return {
      classNames: styles,
      navbarElement: ownProps.withMobileNavBar ? <MobileNavBar /> : <Navbar />,
      localeUtils: LocaleUtils,
      ...ownProps,
    };
  }),
)(DayPicker);
