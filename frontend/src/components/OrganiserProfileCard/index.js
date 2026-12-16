/**
 *
 * OrganiserProfileCard
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import _ from 'lodash';

import withFormats from 'containers/Formats';
import Translate from 'containers/Translate';
import Link from 'containers/Link';
import ProgressiveImg from 'components/ProgressiveImg';
import styles from './styles.scss';

const propTypes = {
  id: PropTypes.number.isRequired,
  title: PropTypes.object.isRequired,
  coverMediaId: PropTypes.number.isRequired,

  formats: PropTypes.arrayOf(PropTypes.object),
  alias: PropTypes.string,
  format: PropTypes.arrayOf(PropTypes.string),
  tags: PropTypes.object,
  images: PropTypes.arrayOf(PropTypes.object),
};
const defaultProps = {
  formats: [],
  alias: null,
  format: [],
  tags: {},
  images: [],
};

function OrganiserProfileCard({
  id,
  alias,
  title,
  format,
  formats,
  tags,
  images,
  coverMediaId,
}) {
  const url = _.isEmpty(alias) ? `/organiser-profile/${id}` : `/${alias}`;

  let coverSrcset = [];
  const coverMedia = _.find(images, ['id', coverMediaId]);
  if (coverMedia && _.has(coverMedia, 'links.details')) {
    coverSrcset = _.map(_.get(coverMedia, 'links.details'), (src, size) => ({
      src,
      size,
    }));
  }

  return (
    <Link to={url} styleName="card">
      <div styleName="cover">
        <ProgressiveImg
          styleName="cover__inner"
          imgClassName={styles.cover__img}
          images={coverSrcset}
        />
      </div>

      <div styleName="desc">
        <div styleName="title">
          <Translate value={title} />
        </div>

        <div styleName="formats">
          {_.map(format, formatId => {
            const formatObj = _.find(formats, ['id', formatId]);

            return <Translate key={formatId} value={formatObj.title} />;
          })}
        </div>

        <div styleName="tags">
          {_.map(tags, tag => (
            <div key={tag.id} styleName="tags__item">
              <Translate value={tag.title} />
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}

OrganiserProfileCard.propTypes = propTypes;
OrganiserProfileCard.defaultProps = defaultProps;

export default withFormats(OrganiserProfileCard);
