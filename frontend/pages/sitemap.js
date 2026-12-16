import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import Sitemap, { actions as sitemapActions } from 'containers/Sitemap';

class SitemapPage extends React.Component {
  static async getInitialProps({ query, store }) {
    const { country, city, format, tag, page = 1, limit = 12 } = query;
    const { dispatch } = store;

    let countries = await dispatch(sitemapActions.loadCountriesWithEvents());
    let cities = [];

    if (country) {
      const currentCountry = _.find(
        countries,
        c =>
          _.replace(c.title, ' ', '-').toLowerCase() === country.toLowerCase(),
      );
      if (currentCountry) {
        cities = await dispatch(
          sitemapActions.loadCitiesWithEvents(currentCountry.id),
        );
      }
    }

    if (format && tag) {
      const currentCity = _.find(
        cities,
        c => _.replace(c.title, ' ', '-').toLowerCase() === city.toLowerCase(),
      );
      if (currentCity) {
        const filterValues = `(cityId:=:${currentCity.id},formatId:=:${
          format
        },tags:in:${tag})`;

        await dispatch(
          sitemapActions.loadEvents({
            filterValues,
            page,
            limit,
          }),
        );
      }
    }

    return {};
  }

  render() {
    const { url } = this.props;
    const asPathWithoutQuery = _.first(_.split(url.asPath, '?'));

    return <Sitemap pathUrl={asPathWithoutQuery} query={url.query} />;
  }
}

export default page({ loadData: { formats: true, tags: true, cities: true } })(
  SitemapPage,
);
