/**
 * OrganiserProfile
 */

import PropTypes from 'prop-types';

import React from 'react';
import { connect } from 'react-redux';
import _ from 'lodash';

import { Router } from 'routes';
import redirect from 'shared/redirect';
import OrganiserProfilePage from 'components/OrganiserProfilePage';
import { organiserActions } from 'services/api/actions';

const propTypes = {
  rateOrganiser: PropTypes.func.isRequired,

  rawOrganiser: PropTypes.object,
  eventEntities: PropTypes.object,
  organiserDontHaveEvents: PropTypes.bool,
};

const defaultProps = {
  rawOrganiser: null,
  eventEntities: null,
  organiserDontHaveEvents: false,
};

export class OrganiserProfile extends React.PureComponent {
  static async getInitialProps(ctx) {
    const { query, store } = ctx;
    const { organiserAlias, organiserId } = query;
    let organiserResp;

    if (!organiserId) {
      organiserResp = await store.dispatch(
        organiserActions.loadByAlias(organiserAlias),
      );
    } else {
      organiserResp = await store.dispatch(
        organiserActions.loadById(organiserId),
      );
    }

    if (organiserResp.error) {
      redirect('/404', ctx);
    }

    const orgId = _.get(organiserResp, ['payload', 'result']);
    const orgEntitiesResp = await store.dispatch(
      organiserActions.loadEntities(orgId),
    );
    const orgHaveEventsResp = await store.dispatch(
      organiserActions.hasEvents(orgId),
    );

    return {
      organiser: _.get(organiserResp.payload, [
        'entities',
        'organisers',
        organiserId,
      ]),
      rawOrganiser: _.get(organiserResp, ['payload', 'rawResponse']),
      organiserEntities: _.get(organiserResp, ['payload', 'entities']),
      eventEntities: _.get(orgEntitiesResp, ['payload', 'rawResponse']),
      organiserDontHaveEvents: !orgHaveEventsResp.payload,
    };
  }

  handleRate = vote => {
    const organiserId = _.get(this.props, ['rawOrganiser', 'id']);
    return this.props
      .rateOrganiser(organiserId, vote)
      .then(({ payload, error }) => {
        if (!error) {
          this.setState({
            organiser: {
              ...this.state.organiser,
              organiser: _.get(payload, [
                'entities',
                'organisers',
                payload.result,
              ]),
            },
            rawOrganiser: {
              ...this.state.rawOrganiser,
              ...payload.rawResponse,
            },
          });
        }
      });
  };

  handleRateEventFallback = () => {
    const { location, pushLocation } = this.props;
    return pushLocation({
      pathname: '/login',
      state: {
        from: _.get(location, 'pathname'),
      },
    });
  };

  render() {
    const { rawOrganiser, eventEntities, organiserDontHaveEvents } = this.props;
    const dataLoaded = _.isObject(rawOrganiser) && _.isObject(eventEntities);
    return !dataLoaded ? null : (
      <OrganiserProfilePage
        organiser={rawOrganiser}
        eventEntities={eventEntities}
        onRate={this.handleRate}
        onRateFallback={this.handleRateEventFallback}
        organiserDontHaveEvents={organiserDontHaveEvents}
      />
    );
  }
}

OrganiserProfile.propTypes = propTypes;
OrganiserProfile.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    rateOrganiser(organiserId, vote) {
      if (organiserId)
        return dispatch(organiserActions.rate(organiserId, vote));
    },
  };
}

export default connect(null, mapDispatchToProps)(OrganiserProfile);
