/**
 * ShareButton
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';

import Icon from 'components/Icon';
import FeatureComingSoonModal from 'components/FeatureComingSoonModal';
import { events } from 'containers/ModalProvider';
import { actionsMessages } from 'commonMessages';
import './styles.scss';

const propTypes = {
  className: PropTypes.string,
};

const defaultProps = {
  className: '',
};

const showModal = () =>
  events.showModal({
    component: FeatureComingSoonModal,
  });

function ShareButton({ className }) {
  return (
    <button
      type="button"
      styleName="button"
      className={className}
      onClick={showModal}
    >
      <Icon name="share" fontSize="16px" />
      <span styleName="button__text">
        <FormattedMessage {...actionsMessages.share} />
      </span>
    </button>
  );
}

ShareButton.propTypes = propTypes;
ShareButton.defaultProps = defaultProps;

export default ShareButton;
