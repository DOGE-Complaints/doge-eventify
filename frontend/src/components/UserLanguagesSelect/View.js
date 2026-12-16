/**
 * UserLanguagesSelectView
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';

import Heading from 'components/Heading';
import { Grid } from 'components/Grid';
import Form from './Form';
import messages from './messages';

const propTypes = {
  goBack: PropTypes.func.isRequired,
};

const defaultProps = {};

class UserLanguagesSelectView extends React.PureComponent {
  render() {
    return (
      <Grid>
        <Heading level={4}>
          <FormattedMessage {...messages.modalTitle} />
        </Heading>
        <Form
          {...this.props}
          onCancel={this.props.goBack}
          afterSave={this.props.goBack}
        />
      </Grid>
    );
  }
}

UserLanguagesSelectView.propTypes = propTypes;
UserLanguagesSelectView.defaultProps = defaultProps;

export default UserLanguagesSelectView;
