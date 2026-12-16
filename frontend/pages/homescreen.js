import React from 'react';
import { createSelector } from 'reselect';
import axios from 'axios';

import { page } from 'page-hocs';
import EvtConfig from 'core/evt-config';

class HomescreenPage extends React.Component {
  static async getInitialProps(context) {
    return {};
  }

  render() {
    return (
      <span>Home!</span>
    );
  }
}

export default page({ loadData: { formats: true, tags: true } })(
  HomescreenPage,
);
