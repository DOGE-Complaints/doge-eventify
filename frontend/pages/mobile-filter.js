import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import MobileFilter from 'components/MobileFilter';
import { afficheActions } from 'services/api/actions';
import { makeSelectAffiches } from 'services/api/selectors';

const affichesSelector = makeSelectAffiches();

class UserEventsPage extends React.Component {
  static async getInitialProps({ query, store }) {
    const afficheId = _.get(query, 'affiche-id', null);
    let affiche;

    if (afficheId) {
      const state = store.getState();
      const affiches = affichesSelector(state);
      affiche = _.get(affiches, afficheId);

      if (_.isEmpty(affiche)) {
        const { payload, error } = await store.dispatch(
          afficheActions.loadById(afficheId),
        );

        if (!error) {
          affiche = payload.rawResponse;
        }
      }
    }

    return {
      affiche,
    };
  }

  render() {
    return <MobileFilter affiche={this.props.affiche} />;
  }
}

export default page({
  loadData: {
    formats: true,
    tags: true,
  },
  layout: false,
})(UserEventsPage);
