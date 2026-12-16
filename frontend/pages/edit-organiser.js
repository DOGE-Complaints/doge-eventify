import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import { organiserActions } from 'services/api/actions';
import EditOrganiserProfile from 'pages/EditOrganiserProfile/EditOrganiserProfile';

class EditOrganiserProfilePage extends React.Component {
  static async getInitialProps(context) {
    const { store: { dispatch }, query } = context;
    const { organiserId } = query;

    await dispatch(organiserActions.loadById(organiserId));

    return {
      organiserId,
    };
  }

  render() {
    const { organiserId } = this.props;
    return <EditOrganiserProfile organiserId={_.parseInt(organiserId)} />;
  }
}

export default page({
  requiredAuth: true,
})(EditOrganiserProfilePage);
