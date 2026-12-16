import PropTypes from 'prop-types';
import React from 'react';
import { FormattedHTMLMessage } from 'react-intl';
import _ from 'lodash';

import Alert from 'components/Alert';
import iconCrop from './img/icon-crop.svg';
import messages from './messages';

import './styles.scss';

const messageSelect = pageName => {
  switch (pageName) {
    case 'addEvent':
      return messages.noCoverAlertEvent;
    case 'editOrganiser':
      return messages.noCoverAlertOrganiser;
    default:
      return null;
  }
};

function NoCoverAlert({ pageName }) {
  const message = messageSelect(pageName);
  return (
    <Alert styleName="no-cover-alert">
      <img src={iconCrop} alt="Crop" />
      <div styleName="no-cover-alert-text">
        {_.isNil(message) || <FormattedHTMLMessage {...message} />}
      </div>
    </Alert>
  );
}

NoCoverAlert.propTypes = {
  pageName: PropTypes.string,
};

NoCoverAlert.defaultProps = {
  pageName: null,
};

export default NoCoverAlert;
