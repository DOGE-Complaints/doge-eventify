import React from 'react';
import { connect } from 'react-redux';
import { page } from 'page-hocs';
import { submit } from 'redux-form';
import _ from 'lodash';
import axios from 'axios';

import EvtConfig from 'core/evt-config';
import redirect from 'shared/redirect';
import { afficheActions, organiserActions } from 'services/api/actions';
import {
  makeSelectAffiches,
  makeSelectOrganisers,
} from 'services/api/selectors';
import EmbeddedEvents from 'containers/EmbeddedEventsContainer';

const affichesSelector = makeSelectAffiches();

class Events extends React.Component {
  static async getInitialProps(context) {
    const { query, store: { getState, dispatch } } = context;

    const afficheId = _.get(query, 'affiche-id');
    const afficheAlias = _.get(query, 'affiche-alias');

    if (_.isEmpty(afficheId) && _.isEmpty(afficheAlias)) {
      redirect('/404', context);
      return { isRedirecting: true };
    }

    const state = getState();
    const affiches = affichesSelector(state);
    let affiche = _.get(affiches, afficheId);
    let hasPublishedOrganisers = false;

    if (_.isEmpty(affiche)) {
      const loadAction = afficheId
        ? afficheActions.loadById
        : afficheActions.loadByAlias;
      const { payload, error } = await dispatch(
        loadAction(afficheId || afficheAlias),
      );

      if (error) {
        return {
          error: true,
        };
      }

      affiche = payload.rawResponse;
    }

    if (affiche && _.get(affiche, 'searchConfig.showOrganisers', true)) {
      const afficheOrganisersIds = _.get(affiche, 'organisersIds', []);
      const endpointParams = `?filter=id:in:${afficheOrganisersIds.join(
        ' ',
      )}&fields=id`;
      const organisersReps = await axios.get(
        `${EvtConfig.stage.apiRootUrl}/organisers/public${endpointParams}`,
      );
      hasPublishedOrganisers = !_.isEmpty(organisersReps.data);
    }

    if (affiche && _.get(affiche, 'organisersIds', []).length === 1) {
      const organiserId = _.get(affiche, ['organisersIds', 0]);
      const organisers = makeSelectOrganisers(state);

      if (!_.has(organisers, organiserId)) {
        await dispatch(organiserActions.loadById(organiserId));
      }
    }

    return {
      query,
      afficheId,
      affiche,
      hasPublishedOrganisers,
    };
  }

  render() {
    const { affiche, afficheId, hasPublishedOrganisers } = this.props;

    return (
      <EmbeddedEvents
        affiche={affiche}
        afficheId={afficheId}
        hasPublishedOrganisers={hasPublishedOrganisers}
      />
    );
  }
}

export default page({
  layout: false,
  loadData: {
    formats: true,
    tags: true,
    cities: true,
    places: true,
  },
})(
  connect(null, dispatch => ({
    submitForm: () => dispatch(submit('filter')),
  }))(Events),
);
