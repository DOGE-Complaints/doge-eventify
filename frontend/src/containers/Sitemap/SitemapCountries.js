/**
 * SitemapCountries
 */

import PropTypes from 'prop-types';
import React from 'react';
import shortId from 'shortid';
import _ from 'lodash';

import Link from 'containers/Link';
import './styles.scss';

function SitemapCountries({ pathUrl, countries, language }) {
  const prepareLink = name => _.replace(name, ' ', '-').toLowerCase();

  return (
    <div styleName="list">
      {countries.map(item => {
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

SitemapCountries.propTypes = {
  pathUrl: PropTypes.string.isRequired,

  countries: PropTypes.arrayOf(PropTypes.object),
  language: PropTypes.string.isRequired,
};
SitemapCountries.defaultProps = {
  countries: [],
};

export default SitemapCountries;
