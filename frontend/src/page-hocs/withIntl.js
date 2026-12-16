/* eslint-disable react/prop-types */

import React, { Component } from 'react';
import { IntlProvider, addLocaleData, injectIntl } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import moment from 'moment';
import Helmet from 'react-helmet';
import _ from 'lodash';

import { appLocales } from 'i18n';
import {
  changeLocale,
  makeSelectLocale,
  makeSelectMessages,
} from 'services/intl';

// Register React Intl's locale data for the user's locale in the browser. This
// locale data was added to the page by `pages/_document.js`. This only happens
// once, on initial page load in the browser.
if (typeof window !== 'undefined' && window.ReactIntlLocaleData) {
  Object.keys(window.ReactIntlLocaleData).forEach(lang => {
    addLocaleData(window.ReactIntlLocaleData[lang]);
  });
}

const connector = connect(
  createStructuredSelector({
    key: makeSelectLocale(),
    locale: makeSelectLocale(),
    messages: makeSelectMessages(),
  }),
  null,
  null,
  { pure: false },
);

class IntlProviderWrapper extends React.Component {
  constructor(props) {
    super(props);
    if (moment.locale() !== props.locale) {
      moment.locale(props.locale);
    }
  }

  render() {
    return (
      <React.Fragment>
        <Helmet htmlAttributes={{ lang: this.props.locale }} />
        <IntlProvider {...this.props} />
      </React.Fragment>
    );
  }
}

const ConnectedIntlProvider = connector(IntlProviderWrapper);

export default Page => {
  const IntlPage = injectIntl(Page);
  const localeSelector = makeSelectLocale();

  return class PageWithIntl extends Component {
    static async getInitialProps(context) {
      const { store: { getState, dispatch } } = context;

      let props = {};
      if (typeof Page.getInitialProps === 'function') {
        props = await Page.getInitialProps(context);
      }

      const locale = _.get(context, 'query.lang');
      const currentLocale = localeSelector(getState());
      if (locale && appLocales.includes(locale) && currentLocale !== locale) {
        await dispatch(changeLocale(locale));
      }

      // Always update the current time on page load/transition because the
      // <IntlProvider> will be a new instance even with pushState routing.
      const now = Date.now();

      return { ...props, now };
    }

    render() {
      const { now, ...props } = this.props;

      return (
        <ConnectedIntlProvider initialNow={now}>
          <IntlPage {...props} />
        </ConnectedIntlProvider>
      );
    }
  };
};
