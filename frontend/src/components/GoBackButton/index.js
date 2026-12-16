/**
 * GoBackButton
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';

import { actionsMessages } from 'commonMessages';
import { goBack } from 'core/router';
import Button from 'components/Button';
import './styles.scss';

function GoBackButton({ goBack, className }) {
  return (
    <Button
      styleName="button"
      className={className}
      type="success"
      onClick={goBack}
    >
      <span>{'← '}</span>
      <FormattedMessage {...actionsMessages.back} />
    </Button>
  );
}

GoBackButton.propTypes = {
  goBack: PropTypes.func.isRequired,

  className: PropTypes.string,
};
GoBackButton.defaultProps = {
  className: '',
};

export default connect(null, { goBack })(GoBackButton);
