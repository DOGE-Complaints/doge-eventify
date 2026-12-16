/**
 * SitemapTags
 */

import PropTypes from 'prop-types';
import React from 'react';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import Link from 'containers/Link';
import filterQueryEncoder from 'containers/EventsView/filterQueryEncoder';
import TagsLinkTree from './components/TagsLinkTree';
import messages from './messages';
import './styles.scss';

const propTypes = {
  language: PropTypes.string.isRequired,

  pathUrl: PropTypes.string,
  pathParams: PropTypes.object,
  tags: PropTypes.arrayOf(PropTypes.object),
  selectedCity: PropTypes.object,
};

const defaultProps = {
  pathUrl: '',
  pathParams: {},
  tags: [],
  selectedCity: null,
};

class SitemapTags extends React.PureComponent {
  renderFilterButton = () => {
    const { pathParams, selectedCity } = this.props;
    const formatId = [parseInt(_.get(pathParams, 'format'), 10)];
    const filterValues = {
      cityId: _.isEmpty(selectedCity) ? '' : selectedCity.id,
      formatId,
    };
    const link = `/events?filter=${filterQueryEncoder.stringify(filterValues)}`;

    return (
      <Link to={link} buttonStyle="primary" styleName="button">
        <FormattedMessage {...messages.moreFilters} />
      </Link>
    );
  };

  render() {
    const { tags, pathUrl, language } = this.props;

    return (
      <div>
        <span styleName="desc">
          <FormattedMessage {...messages.desc} />
        </span>
        <br />

        {this.renderFilterButton()}

        <TagsLinkTree nodes={tags} pathUrl={pathUrl} language={language} />
      </div>
    );
  }
}

SitemapTags.propTypes = propTypes;
SitemapTags.defaultProps = defaultProps;

export default SitemapTags;
