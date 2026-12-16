import React from 'react';

import { page } from 'page-hocs';
import UserEvents from 'containers/UserEventsPage';
import { loadUserOrganisers } from 'services/api/actions';

class UserEventsPage extends React.Component {
  static async getInitialProps(context) {
    const { store, query } = context;
    await store.dispatch(loadUserOrganisers());

    return {
      query,
    };
  }

  render() {
    return <UserEvents query={this.props.query} />;
  }
}

export default page({
  requiredAuth: true,
})(UserEventsPage);
