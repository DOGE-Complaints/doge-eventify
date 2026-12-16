import React from 'react';

import { page } from 'page-hocs';
import { UserRoleEnum } from 'core/evt-enums';
import AfficheUIConfig from 'pages/AfficheUIConfig/AfficheUIConfig';
import { afficheActions } from 'services/api/actions';

class AfficheUIConfigPage extends React.Component {
  static async getInitialProps(context) {
    const { store, query } = context;
    const { afficheId } = query;

    await store.dispatch(afficheActions.loadById(afficheId));

    return {
      afficheId,
    };
  }

  render() {
    return <AfficheUIConfig afficheId={this.props.afficheId} />;
  }
}

export default page({
  roles: [UserRoleEnum.ADMIN],
})(AfficheUIConfigPage);
