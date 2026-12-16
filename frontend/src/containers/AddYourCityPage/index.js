/**
 *
 * AddYourCityPage
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Helmet from 'react-helmet';
import { intlShape, injectIntl } from 'react-intl';
import { compose } from 'recompose';

import { goBack } from 'core/router';
import { Grid } from 'components/Grid';
import AddCityFormContainer from 'containers/AddCityFormContainer';
import messages from './messages';

export class AddYourCityPage extends React.PureComponent {
  render() {
    const { intl: { formatMessage } } = this.props;
    return (
      <Grid>
        <Helmet title={formatMessage(messages.metaTitle)} />

        <AddCityFormContainer
          onSubmitSuccess={this.props.onSubmitSuccess}
          onCancelClick={this.props.onCancelClick}
        />
      </Grid>
    );
  }
}

AddYourCityPage.propTypes = {
  intl: intlShape.isRequired,
  onSubmitSuccess: PropTypes.func.isRequired,
};

function mapDispatchToProps(dispatch) {
  return {
    onSubmitSuccess: () => dispatch(goBack()),
    onCancelClick: () => {
      dispatch(goBack());
    },
  };
}

export default compose(connect(null, mapDispatchToProps), injectIntl)(
  AddYourCityPage,
);
