/**
 * SitemapCities
 */

import PropTypes from 'prop-types';
import React from 'react';
import shortId from 'shortid';
import _ from 'lodash';

import Link from 'containers/Link';
import './styles.scss';

function SitemapCities({ cities, pathUrl, language }) {
  const prepareLink = name => _.replace(name, ' ', '-').toLowerCase();

  return (
    <div styleName="list">
      {cities.map(item => {
        const link = `${pathUrl}/${prepareLink(item.title)}?lang=${language}`;

        return (
          <Link key={shortId.generate()} to={link} styleName="list-item">
            {item.title}
          </Link>
        );
      })}
    </div>
  );
}

SitemapCities.propTypes = {
  language: PropTypes.string.isRequired,

  cities: PropTypes.arrayOf(PropTypes.object),
  pathUrl: PropTypes.string,
};
SitemapCities.defaultProps = {
  cities: [],
  pathUrl: '',
};

export default SitemapCities;
