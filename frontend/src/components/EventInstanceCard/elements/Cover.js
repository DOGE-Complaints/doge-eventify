import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import ProgressiveImg from 'components/ProgressiveImg';
import styles from './styles.scss';

function Cover({
  srcset,
  tinySrc,
  aspectRatio,
  maintainAspectRatio,
  className,
}) {
  const styleName = cx('cover', {
    'cover--aspect': maintainAspectRatio,
    'cover--aspect-16-9': maintainAspectRatio && aspectRatio === '16-9',
    'cover--aspect-21-10': maintainAspectRatio && aspectRatio === '21-10',
  });

  return (
    <div styleName={styleName} className={className}>
      <ProgressiveImg
        styleName="cover__inner"
        imgClassName={styles['cover__img-element']}
        images={srcset}
        tinySrc={tinySrc}
      />
    </div>
  );
}

Cover.propTypes = {
  srcset: PropTypes.arrayOf(
    PropTypes.shape({
      src: PropTypes.string.isRequired,
      size: PropTypes.string,
    }),
  ).isRequired,

  tinySrc: PropTypes.string,
  aspectRatio: PropTypes.oneOf(['16-9', '21-10']),
  maintainAspectRatio: PropTypes.bool,
  className: PropTypes.string,
};

Cover.defaultProps = {
  tinySrc: null,
  aspectRatio: '16-9',
  maintainAspectRatio: true,
  className: null,
};

export default Cover;
