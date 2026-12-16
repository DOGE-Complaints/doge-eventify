import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import { UserRoleEnum } from 'core/evt-enums';
import { AdminRoutes } from 'containers/AdminViews';

const views = _.keyBy(AdminRoutes, 'view');
const availableViews = _.keys(views);

class AdminPage extends React.Component {
  static async getInitialProps({ query }) {
    return {
      view: _.includes(availableViews, query.view) ? query.view : 'root',
    };
  }

  render() {
    const Component = views[this.props.view].component;
    return <Component />;
  }
}

export default page({
  roles: [UserRoleEnum.ADMIN],
})(AdminPage);
