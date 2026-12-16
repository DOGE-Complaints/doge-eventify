import React from 'react';
import { createSelector } from 'reselect';
import axios from 'axios';

import { page } from 'page-hocs';
import DemoProfiles from 'pages/DemoProfiles/DemoProfiles';
import EvtConfig from 'core/evt-config';
import { makeSelectLocale } from 'services/intl';

const loadProfilesForLocale = locale =>
  axios.get(`${EvtConfig.stage.apiRootUrl}/organisers/demo/${locale}`);

const availableLocales = ['en', 'ru'];
const localeSelector = createSelector(
  makeSelectLocale(),
  locale => (availableLocales.includes(locale) ? locale : availableLocales[0]),
);

class DemoProfilePage extends React.Component {
  static async getInitialProps(context) {
    const { query, store } = context;
    const locale = localeSelector(store.getState());

    const { status, data } = await loadProfilesForLocale(locale);
    let error = false;
    let initialData = { [locale]: data };

    if (status < 200 || status >= 400) {
      error = true;
      initialData = {};
    }

    return {
      error,
      initialData,
      action: query.action,
    };
  }

  render() {
    const { initialData, error, action } = this.props;

    return (
      <DemoProfiles initialData={initialData} error={error} action={action} />
    );
  }
}

export default page({ loadData: { formats: true, tags: true } })(
  DemoProfilePage,
);
