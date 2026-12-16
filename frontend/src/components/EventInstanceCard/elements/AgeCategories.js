import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import _ from 'lodash';

import { AgeCategoryEnum } from 'core/evt-enums';
import './styles.scss';

function AgeCategories({ ageCategories, onItemClick }) {
  const hasClickHandler = _.isFunction(onItemClick);
  const ItemElement = hasClickHandler ? 'button' : 'span';

  return (
    <span styleName="age-categories">
      {ageCategories.map(categoryName => {
        const translate = AgeCategoryEnum.of(categoryName).translate;
        const extraProps = hasClickHandler
          ? {
              type: 'button',
              value: categoryName,
              onClick: onItemClick,
            }
          : {};
        return (
          <ItemElement
            key={categoryName}
            styleName="age-categories__item"
            {...extraProps}
          >
            <FormattedMessage {...translate} />
          </ItemElement>
        );
      })}
    </span>
  );
}

AgeCategories.propTypes = {
  ageCategories: PropTypes.arrayOf(PropTypes.oneOf(AgeCategoryEnum.allNames))
    .isRequired,

  onItemClick: PropTypes.func,
};

AgeCategories.defaultProps = {
  onItemClick: null,
};

export default AgeCategories;
