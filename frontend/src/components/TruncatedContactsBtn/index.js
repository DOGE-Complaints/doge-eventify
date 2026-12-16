/**
 *
 * TruncatedContactsBtn
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { noop } from 'lodash';

import { actionsMessages } from 'commonMessages';
import './styles.scss';

const propTypes = {
  show: PropTypes.bool,
  onClick: PropTypes.func,
};

const defaultProps = {
  show: false,
  onClick: noop,
};

function TruncatedContactsBtn({ show, onClick }) {
  return (
    !show && (
      <button type="button" styleName="show-btn" onClick={onClick}>
        <FormattedMessage {...actionsMessages.show} />
      </button>
    )
  );
}

TruncatedContactsBtn.propTypes = propTypes;
TruncatedContactsBtn.defaultProps = defaultProps;

export default TruncatedContactsBtn;
