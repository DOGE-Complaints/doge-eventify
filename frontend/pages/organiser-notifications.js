import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import { organiserActions, loadUserOrganisers } from 'services/api/actions';
import MailNotify from 'pages/MailNotify/MailNotify';

class OrganiserNotificationsPage extends React.Component {
  static async getInitialProps(context) {
    const { store: { dispatch }, query } = context;
    const { organiserId } = query;

    const [organiserResp] = await Promise.all([
      dispatch(organiserActions.loadById(organiserId)),
      dispatch(loadUserOrganisers()),
    ]);

    return {
      organiserId,
      initialOrganiserState: _.get(organiserResp, 'payload.rawResponse'),
    };
  }

  render() {
    const { organiserId, initialOrganiserState } = this.props;
    return (
      <MailNotify
        organiserId={_.parseInt(organiserId)}
        initialOrganiserState={initialOrganiserState}
      />
    );
  }
}

export default page({
  requiredAuth: true,
})(OrganiserNotificationsPage);
