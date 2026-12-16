import React from 'react';

import { page } from 'page-hocs';

import TicketSettings from 'containers/TicketSettings';
import { actions } from 'containers/TicketSettings';

class TicketSettingsPage extends React.Component {
  static async getInitialProps(context) {
    const { store } = context;

    await store.dispatch(actions.loadTicketConfigs());
  }

  render() {
    return <TicketSettings />;
  }
}

export default page({
  loadData: {
    userOrganisers: true,
  },
  requiredAuth: true,
})(TicketSettingsPage);
