/**
 * Sitemap
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { createSelector, createStructuredSelector } from 'reselect';
import _ from 'lodash';

import { phrases } from 'commonMessages';
import withFormats from 'containers/Formats';
import { withTranslate } from 'containers/Translate';
import ComponentLoading from 'core/components/ComponentLoading';
import Breadcrumbs from 'components/Breadcrumbs';
import { loadTagsTree } from 'services/api/actions';
import { makeSelectTagsTree } from 'services/api/selectors';
import {
  loadCountriesWithEvents,
  loadCitiesWithEvents,
  loadEvents,
} from './actions';
import {
  makeSelectSitemapCountries,
  makeSelectSitemapCities,
  makeSelectSitemapEvents,
  makeSelectSitemapEventsHeaders,
  makeSelectIsDataLoading,
  makeSelectIsDataError,
  makeSelectIsDataNotAsked,
} from './selectors';
import SitemapCountries from './SitemapCountries';
import SitemapCities from './SitemapCities';
import SitemapFormats from './SitemapFormats';
import SitemapTags from './SitemapTags';
import SitemapEvents from './SitemapEvents';
import SitemapLanguages from './SitemapLanguages';
import './styles.scss';

const propTypes = {
  translate: PropTypes.func.isRequired,
  loadCountries: PropTypes.func.isRequired,
  loadCities: PropTypes.func.isRequired,
  loadTagsTree: PropTypes.func.isRequired,
  loadEvents: PropTypes.func.isRequired,
  currentView: PropTypes.oneOf([
    'languages',
    'countries',
    'cities',
    'formats',
    'tags',
    'events',
  ]).isRequired,

  countries: PropTypes.arrayOf(PropTypes.object),
  cities: PropTypes.arrayOf(PropTypes.object),
  formats: PropTypes.arrayOf(PropTypes.object),
  tags: PropTypes.arrayOf(PropTypes.object),
  events: PropTypes.arrayOf(PropTypes.object),
  eventsHeaders: PropTypes.object,
  countryFromUrl: PropTypes.string,
  selectedCountry: PropTypes.object,
  selectedCity: PropTypes.object,
  isDataLoading: PropTypes.bool,
  isLoadingError: PropTypes.bool,
  isDataNotAsked: PropTypes.bool,
  pathUrl: PropTypes.string,
  pathParams: PropTypes.object,
};

const defaultProps = {
  countries: [],
  cities: [],
  formats: [],
  tags: [],
  events: [],
  eventsHeaders: {},
  countryFromUrl: null,
  selectedCity: null,
  selectedCountry: null,
  isDataLoading: false,
  isLoadingError: false,
  isDataNotAsked: true,
  pathUrl: '',
  pathParams: {},
};

class Sitemap extends React.PureComponent {
  constructor(props) {
    super(props);

    this.limit = 12;

    this.state = {
      crumbs: Sitemap.getCrumbs(props),
    };
  }

  componentDidMount() {
    if (this.props.isDataNotAsked) {
      this.handleLoadResources(this.props);
    }
  }

  componentWillReceiveProps(nextProps) {
    if (this.props.currentView !== nextProps.currentView) {
      this.handleLoadResources(nextProps);
    }
  }

  handleLoadResources = props => {
    this.loadResources(props).then(() => {
      if (props.currentView === 'events') this.handleLoadEvents();

      this.setCrumbs();
    });
  };

  loadResources = props => {
    const {
      countries,
      cities,
      selectedCountry,
      countryFromUrl,
      tags,
      loadCountries,
      loadCities,
      loadTagsTree,
      currentView,
    } = props;

    let promises = [];
    /* eslint-disable no-fallthrough */
    switch (currentView) {
      case 'events':
      case 'tags':
        if (_.isEmpty(tags)) promises.push(loadTagsTree());
      case 'formats':
      case 'cities':
        if (_.isEmpty(cities)) {
          if (_.isEmpty(countries)) {
            promises.push(
              loadCountries().then(data => {
                const selectedCountryObj = _.find(
                  data,
                  country =>
                    _.replace(country.title, ' ', '-').toLowerCase() ===
                    countryFromUrl.toLowerCase(),
                );

                return loadCities(selectedCountryObj.id);
              }),
            );

            break;
          } else {
            promises.push(loadCities(selectedCountry.id));
          }
        }
      case 'countries':
        if (_.isEmpty(countries)) promises.push(loadCountries());
      default:
        break;
    }
    /* eslint-enable no-fallthrough */

    return Promise.all(promises);
  };

  handleLoadEvents = (page = 1) => {
    const { pathParams, loadEvents, selectedCity } = this.props;
    const formatId = parseInt(_.get(pathParams, 'format'), 10);
    const tagId = parseInt(_.get(pathParams, 'tag'), 10);
    const filterValues = `(cityId:=:${selectedCity.id},formatId:=:${
      formatId
    },tags:in:${tagId})`;

    return loadEvents(filterValues, page, this.limit);
  };

  static getCrumbs(props) {
    const {
      currentView,
      pathParams,
      selectedCountry,
      selectedCity,
      tags,
      formats,
      translate,
    } = props;
    const { lang } = pathParams;
    const formatId = parseInt(_.get(pathParams, 'format'), 10);
    const selectedFormat = _.find(formats, ['id', formatId]);
    const tagId = parseInt(_.get(pathParams, 'tag'), 10);
    const selectedTag = _.find(tags, tag => {
      if (tag.id === tagId) {
        return true;
      } else if (_.has(tag, 'children')) {
        return _.find(tag.children, ['id', tagId]);
      }
    });
    const countryUrlString = _.get(pathParams, 'country');
    const cityUrlString = _.get(pathParams, 'city');

    let crumbs = [
      {
        title: phrases.allEvents,
        link: `/allevents?lang=${lang}`,
      },
    ];
    /* eslint-disable no-fallthrough */
    switch (currentView) {
      case 'events':
        crumbs[4] = {
          title: translate(selectedTag.title),
          link: `/allevents/${countryUrlString}/${cityUrlString}/${formatId}/${
            tagId
          }?lang=${lang}`,
        };
      case 'tags':
        crumbs[3] = {
          title: translate(selectedFormat.title),
          link: `/allevents/${countryUrlString}/${cityUrlString}/${
            formatId
          }?lang=${lang}`,
        };
      case 'formats':
        crumbs[2] = {
          title: selectedCity.title,
          link: `/allevents/${countryUrlString}/${cityUrlString}?lang=${lang}`,
        };
      case 'cities':
        crumbs[1] = {
          title: selectedCountry.title,
          link: `/allevents/${countryUrlString}?lang=${lang}`,
        };
      case 'countries':
      default:
        break;
    }
    /* eslint-enable no-fallthrough */

    return crumbs;
  }

  setCrumbs = () => {
    this.setState({
      crumbs: Sitemap.getCrumbs(this.props),
    });
  };

  renderContent = currentView => {
    const {
      countries,
      cities,
      formats,
      tags,
      events,
      eventsHeaders,
      selectedCity,
      pathUrl,
      pathParams,
    } = this.props;
    const { lang } = pathParams;

    switch (currentView) {
      case 'languages':
        return <SitemapLanguages pathUrl={pathUrl} />;
      case 'countries':
        return (
          <SitemapCountries
            pathUrl={pathUrl}
            countries={countries}
            language={lang}
          />
        );
      case 'cities':
        return (
          <SitemapCities cities={cities} pathUrl={pathUrl} language={lang} />
        );
      case 'formats':
        return (
          <SitemapFormats
            formats={formats}
            pathUrl={pathUrl}
            selectedCity={selectedCity}
            language={lang}
          />
        );
      case 'tags':
        return (
          <SitemapTags
            tags={tags}
            pathUrl={pathUrl}
            pathParams={pathParams}
            selectedCity={selectedCity}
            language={lang}
          />
        );
      case 'events':
        return (
          <SitemapEvents
            events={events}
            eventsHeaders={eventsHeaders}
            loadEvents={this.handleLoadEvents}
            pathParams={pathParams}
            selectedCity={selectedCity}
            limit={this.limit}
          />
        );
      default:
        return null;
    }
  };

  render() {
    const {
      currentView,
      isDataLoading,
      isLoadingError,
      isDataNotAsked,
    } = this.props;
    const { crumbs } = this.state;

    return (
      <div styleName="container">
        <Breadcrumbs crumbs={crumbs} />

        {isDataLoading || isDataNotAsked ? (
          <ComponentLoading />
        ) : isLoadingError ? (
          <span>Error while loading.</span>
        ) : (
          this.renderContent(currentView)
        )}
      </div>
    );
  }
}

Sitemap.propTypes = propTypes;
Sitemap.defaultProps = defaultProps;

const querySelector = (state, props) => props.query;

const currentViewSelector = createSelector(querySelector, params => {
  const { lang, country, city, tag, format } = params;

  if (!lang) return 'languages';

  const currentPathOptions = [
    { country },
    { city },
    { format },
    { tag },
  ].filter(value => !_.isNil(_.sample(value)));
  const lastOption = _.keys(_.last(currentPathOptions))[0];

  switch (lastOption) {
    case 'country':
      return 'cities';
    case 'city':
      return 'formats';
    case 'format':
      return 'tags';
    case 'tag':
      return 'events';
    default:
      return 'countries';
  }
});

const countryFromUrlSelector = createSelector(querySelector, params =>
  _.get(params, 'country', null),
);

const selectedCountrySelector = createSelector(
  makeSelectSitemapCountries(),
  querySelector,
  (countries, params) => {
    const countryFromUrl = _.get(params, 'country', null);

    if (_.isNull(countryFromUrl)) return null;

    return _.find(
      countries,
      country =>
        _.replace(country.title, ' ', '-').toLowerCase() ===
        countryFromUrl.toLowerCase(),
    );
  },
);

const selectedCitySelector = createSelector(
  makeSelectSitemapCities(),
  querySelector,
  (cities, params) => {
    const cityFromUrl = _.get(params, 'city', null);

    if (_.isNull(cityFromUrl)) return null;

    return _.find(
      cities,
      city =>
        _.replace(city.title, ' ', '-').toLowerCase() ===
        cityFromUrl.toLowerCase(),
    );
  },
);

const mapStateToProps = createStructuredSelector({
  pathParams: querySelector,
  currentView: currentViewSelector,
  countryFromUrl: countryFromUrlSelector,
  countries: makeSelectSitemapCountries(),
  cities: makeSelectSitemapCities(),
  tags: makeSelectTagsTree(),
  events: makeSelectSitemapEvents(),
  eventsHeaders: makeSelectSitemapEventsHeaders(),
  selectedCountry: selectedCountrySelector,
  selectedCity: selectedCitySelector,
  isDataLoading: makeSelectIsDataLoading(),
  isLoadingError: makeSelectIsDataError(),
  isDataNotAsked: makeSelectIsDataNotAsked(),
});

function mapDispatchToProps(dispatch) {
  return {
    loadCountries: () => dispatch(loadCountriesWithEvents()),
    loadCities: countryId => dispatch(loadCitiesWithEvents(countryId)),
    loadTagsTree: () => dispatch(loadTagsTree()),
    loadEvents: (filterValues, page, limit) =>
      dispatch(loadEvents({ filterValues, page, limit })),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  withFormats(withTranslate(Sitemap)),
);
