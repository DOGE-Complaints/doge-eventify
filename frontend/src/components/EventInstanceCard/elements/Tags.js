import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { phrases } from 'commonMessages';
import Translate from 'containers/Translate';
import './styles.scss';

function Tags({ tags, onItemClick, truncate, truncateLength }) {
  const hasClickHandler = _.isFunction(onItemClick);
  const ItemElement = hasClickHandler ? 'button' : 'span';
  const tagsToShow = truncate ? tags.slice(0, truncateLength) : tags;
  const showTagsMoreMsg = truncate && tags.length > truncateLength;

  return (
    <div styleName="tags">
      {tagsToShow.map(({ id, title }) => {
        const extraProps = hasClickHandler
          ? {
              type: 'button',
              value: id,
              onClick: onItemClick,
            }
          : {};
        return (
          <ItemElement key={id} styleName="tags__item" {...extraProps}>
            <Translate value={title} />
          </ItemElement>
        );
      })}

      {showTagsMoreMsg && (
        <span styleName="tags__more-msg">
          <FormattedMessage
            {...phrases.andMore}
            values={{ amount: tags.length - tagsToShow.length }}
          />
        </span>
      )}
    </div>
  );
}

Tags.propTypes = {
  tags: PropTypes.arrayOf(PropTypes.object).isRequired,

  onItemClick: PropTypes.func,
  truncate: PropTypes.bool,
  truncateLength: PropTypes.number,
};

Tags.defaultProps = {
  onItemClick: null,
  truncate: false,
  truncateLength: 3,
};

export default Tags;
