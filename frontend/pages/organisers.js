import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import Organisers from 'pages/Organisers/Organisers';

class OrganisersPage extends React.Component {
  static async getInitialProps({ query }) {
    const { page = 1 } = query;
    const { status, data, headers } = await Organisers.loadProfiles({
      params: { page },
    });
    let initialState = {};

    if (status >= 200 && status < 400) {
      initialState = {
        profiles: data,
        page: _.toNumber(_.get(headers, 'x-current-page')),
        totalPages: _.toNumber(_.get(headers, 'x-total-pages')),
      };
    }

    return {
      initialState,
    };
  }

  render() {
    const { initialState } = this.props;

    return <Organisers initialState={initialState} />;
  }
}

export default page({ loadData: { formats: true, tags: true } })(
  OrganisersPage,
);
