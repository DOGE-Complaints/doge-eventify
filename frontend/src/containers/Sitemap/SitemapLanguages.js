/**
 * SitemapLanguages
 */

import React from 'react';
import PropTypes from 'prop-types';

import Link from 'containers/Link';
import { appLocales } from 'i18n';
import './styles.scss';

function SitemapLanguages({ pathUrl }) {
  return (
    <div styleName="list">
      {appLocales.map(lang => {
        const link = `${pathUrl}?lang=${lang}`;

        return (
          <Link key={lang} to={link} styleName="list-item">
            {lang}
          </Link>
        );
      })}
    </div>
  );
}

SitemapLanguages.propTypes = {
  pathUrl: PropTypes.string.isRequired,
};
SitemapLanguages.defaultProps = {};

export default SitemapLanguages;
