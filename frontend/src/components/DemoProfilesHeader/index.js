/**
 *
 * DemoProfilesHeader
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';

import { actionsMessages } from 'commonMessages';
import { goBack } from 'core/router';
import { CreateProfileButton } from 'components/OrganiserWizard';
import { Grid } from 'components/Grid';
import organiserMenuMessages from 'components/OrganiserMenu/messages';
import LocaleToggle from 'containers/LocaleToggle';
import './styles.scss';

const propTypes = {
  goBack: PropTypes.func.isRequired,
};
const defaultProps = {};

function DemoProfilesHeader({ goBack: onGoBackClick }) {
  return (
    <div styleName="container">
      <Grid wide>
        <div styleName="inner">
          <div
            styleName="go-back-btn"
            onClick={onGoBackClick}
            role="link"
            tabIndex={0}
          >
            <FormattedMessage {...actionsMessages.goBack} />
          </div>

          <CreateProfileButton styleName="create-profile-btn">
            <FormattedMessage {...organiserMenuMessages.navLinkCreateProfile} />
          </CreateProfileButton>

          <LocaleToggle theme="outline" />
        </div>
      </Grid>
    </div>
  );
}

DemoProfilesHeader.propTypes = propTypes;
DemoProfilesHeader.defaultProps = defaultProps;

export default connect(null, { goBack })(DemoProfilesHeader);
