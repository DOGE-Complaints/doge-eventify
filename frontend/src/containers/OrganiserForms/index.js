/**
 *
 * UserEventsPage
 */

import React from 'react';
import PropTypes from 'prop-types';
import { intlShape, injectIntl } from 'react-intl';
import { connect } from 'react-redux';
import Helmet from 'react-helmet';
import { createStructuredSelector, createSelector } from 'reselect';
import { compose } from 'recompose';
import _ from 'lodash';

import {
  makeSelectUserOrganisers,
  makeSelectUserOrganisersCount,
} from 'services/api/selectors';
import { Grid } from 'components/Grid';

import Header from './Header';
import FormsList from './FormsList';
import messages from './messages';

export class OrganiserForms extends React.PureComponent {
  constructor(props) {
    super(props);

    const { initialOrganiserId } = props;
    this.state = {
      initialOrganiserId,
      organiserId: _.isNaN(initialOrganiserId) ? null : initialOrganiserId,
    };
  }

  static getDerivedStateFromProps(nextProps, prevState) {
    if (
      !_.isNaN(nextProps.initialOrganiserId) &&
      nextProps.initialOrganiserId !== prevState.initialOrganiserId
    ) {
      return {
        initialOrganiserId: nextProps.initialOrganiserId,
        organiserId: nextProps.initialOrganiserId,
      };
    }

    return null;
  }

  handleChangeOrganiserId = organiserId => {
    this.props.onChangeOrganiserId(organiserId);
    this.setState({
      organiserId,
    });
  };

  handleDeleteForm = formId => {
    console.log('handleDeleteForm', formId);
  };

  handleCloneForm = formId => {
    console.log('handleCloneForm', formId);
  };

  render() {
    const { forms, organisers, intl: { formatMessage } } = this.props;
    const { organiserId } = this.state;

    return (
      <Grid maxWidth={748}>
        <Helmet title={formatMessage(messages.metaTitle)} />
        <Header
          organisers={organisers}
          activeOrganiserId={organiserId}
          onChangeOrganiserId={this.handleChangeOrganiserId}
        />
        <FormsList
          items={forms}
          onCloneItem={this.handleCloneForm}
          onDeleteItem={this.handleDeleteForm}
        />
      </Grid>
    );
  }
}

OrganiserForms.propTypes = {
  intl: intlShape.isRequired,
  organisers: PropTypes.arrayOf(PropTypes.object),
  onChangeOrganiserId: PropTypes.func.isRequired,

  forms: PropTypes.arrayOf(PropTypes.object),
  initialOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

OrganiserForms.defaultProps = {
  forms: [],
  initialOrganiserId: null,
};

const organisersIdsSelector = createSelector(
  makeSelectUserOrganisers(),
  organisers => (_.isArray(organisers) ? _.map(organisers, 'id') : []),
);

const mapStateToProps = createStructuredSelector({
  organisers: makeSelectUserOrganisers(),
  organisersCount: makeSelectUserOrganisersCount(),
  organisersIds: organisersIdsSelector,
});

export default compose(connect(mapStateToProps), injectIntl)(OrganiserForms);
