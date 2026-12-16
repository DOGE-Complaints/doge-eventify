import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';

import { actionsMessages } from 'commonMessages';
import Icon from 'components/Icon';
import './buttons.scss';

function FilterToolBarButtons({
  onButtonClick,
  showPublishButton,
  showDeleteButton,
}) {
  return (
    <div styleName="container">
      {showPublishButton && (
        <button
          styleName="button"
          onClick={() => onButtonClick('publish')}
          type="button"
        >
          <Icon name="daw" color="green" fontSize="14px" />
          <span styleName="button-label">
            <FormattedMessage {...actionsMessages.publish} />
          </span>
        </button>
      )}

      {showDeleteButton && (
        <button
          styleName="button"
          onClick={() => onButtonClick('delete')}
          type="button"
        >
          <Icon name="trash-alt" source="fa" color="green" fontSize="20px" />
          <span styleName="button-label">
            <FormattedMessage {...actionsMessages.delete} />
          </span>
        </button>
      )}
    </div>
  );
}

FilterToolBarButtons.propTypes = {
  onButtonClick: PropTypes.func.isRequired,

  showPublishButton: PropTypes.bool,
  showDeleteButton: PropTypes.bool,
};
FilterToolBarButtons.defaultProps = {
  showPublishButton: false,
  showDeleteButton: false,
};

export default FilterToolBarButtons;
