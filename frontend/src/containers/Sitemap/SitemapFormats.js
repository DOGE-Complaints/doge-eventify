/**
 * SitemapFormats
 */

import PropTypes from 'prop-types';
import React from 'react';
import shortId from 'shortid';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import Link from 'containers/Link';
import Translate from 'containers/Translate';
import filterQueryEncoder from 'containers/EventsView/filterQueryEncoder';
import messages from './messages';
import './styles.scss';

const propTypes = {
  language: PropTypes.string.isRequired,

  formats: PropTypes.arrayOf(PropTypes.object),
  pathUrl: PropTypes.string,
  selectedCity: PropTypes.object,
};

const defaultProps = {
  formats: [],
  pathUrl: '',
  selectedCity: null,
};

class SitemapFormats extends React.PureComponent {
  renderFilterButton = () => {
    const { selectedCity } = this.props;
    const filterValues = {
      cityId: _.isEmpty(selectedCity) ? '' : selectedCity.id,
    };
    const link = `/events?filter=${filterQueryEncoder.stringify(filterValues)}`;

    return (
      <Link to={link} buttonStyle="primary" styleName="button">
        <FormattedMessage {...messages.moreFilters} />
      </Link>
    );
  };

  render() {
    const { pathUrl, formats, language } = this.props;

    return (
      <div>
        <span styleName="desc">
          <FormattedMessage {...messages.desc} />
        </span>
        <br />

        {this.renderFilterButton()}

        <div styleName="list">
          {formats.map(format => {
            const link = `${pathUrl}/${format.id}?lang=${language}`;

            return (
              <Link key={shortId.generate()} to={link} styleName="list-item">
                <Translate value={format.title} />
              </Link>
            );
          })}
        </div>
      </div>
    );
  }
}

SitemapFormats.propTypes = propTypes;
SitemapFormats.defaultProps = defaultProps;

export default SitemapFormats;
