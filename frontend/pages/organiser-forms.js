import React from 'react';
import _ from 'lodash';

import redirect from 'shared/redirect';
import { page } from 'page-hocs';
import OrganiserForms from 'containers/OrganiserForms';
import { loadUserOrganisers } from 'services/api/actions';
import { makeSelectUserOrganisersIds } from 'services/api/selectors';
import { Router } from 'routes';

const selectUserOrganisersIds = makeSelectUserOrganisersIds();

class OrganiserFormsPage extends React.Component {
  static async getInitialProps(context) {
    const { store: { dispatch, getState }, query, asPath } = context;

    let organiserId = _.parseInt(query.organiserId);
    const userOrganisersIds = selectUserOrganisersIds(getState());

    if (_.isNaN(organiserId) || !_.includes(userOrganisersIds, organiserId)) {
      organiserId = null;
    }

    const userOrganisers = await dispatch(loadUserOrganisers());

    if (!organiserId && !userOrganisers.error) {
      organiserId = _.get(
        _.first(_.get(userOrganisers, 'payload.organisers')),
        'id',
      );
      redirect(
        `${_.first(_.split(asPath, '?'))}?organiserId=${organiserId}`,
        context,
      );
    }

    const forms = [
      {
        id: 1,
        title: 'Masterclass',
        fields: [
          {
            title: 'Name',
          },
          {
            title: 'Birth date',
          },
          {
            title: 'Comment',
          },
        ],
      },
      {
        id: 2,
        title: 'Test form',
        fields: [
          {
            title: 'First name',
          },
          {
            title: 'Last name',
          },
          {
            title: 'Email',
          },
        ],
      },
    ];

    return {
      forms,
      organiserId,
    };
  }

  handleChangeOrganiserId = organiserId => {
    Router.pushRoute(
      'organiser-forms',
      {
        ...this.props.url.query,
        organiserId,
      },
      { shallow: true },
    );
  };

  render() {
    const { organiserId, forms } = this.props;
    return (
      <OrganiserForms
        initialOrganiserId={_.parseInt(organiserId, 10)}
        onChangeOrganiserId={this.handleChangeOrganiserId}
        forms={_.map(forms, form => ({ ...form, organiserId }))}
      />
    );
  }
}

export default page({
  requiredAuth: true,
})(OrganiserFormsPage);
