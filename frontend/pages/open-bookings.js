import React from 'react';

import { page } from 'page-hocs';
import { Router } from 'routes';

import OpenBookingsFormContainer from 'containers/OpenBookingsFormContainer';

class OpenBookingsPage extends React.Component {
  static async getInitialProps(context) {
    const { query } = context;
    const { organiserId, eventId } = query;

    return {
      initialOrganiserId: organiserId ? parseInt(organiserId, 10) : null,
      initialEventId: eventId ? parseInt(eventId, 10) : null,
    };
  }

  constructor(props) {
    super(props);

    this.state = {
      organiserId: props.initialOrganiserId,
      eventId: props.initialEventId,
    };
  }

  handleOrganiserChange = organiserId => {
    const to = `/open-bookings/${organiserId}`;

    Router.pushRoute(to, to, { shallow: true });
    this.setState({
      organiserId,
      eventId: null,
    });
  };

  handleEventChange = eventId => {
    const { organiserId } = this.state;
    const to = `/open-bookings/${organiserId}/${eventId}`;

    Router.pushRoute(to, to, { shallow: true });
    this.setState({
      eventId,
    });
  };

  render() {
    const { organiserId, eventId } = this.state;

    return (
      <OpenBookingsFormContainer
        organiserId={organiserId}
        eventId={eventId}
        onOrganiserChange={this.handleOrganiserChange}
        onEventChange={this.handleEventChange}
      />
    );
  }
}

export default page({
  loadData: {
    userOrganisers: true,
  },
  requiredAuth: true,
})(OpenBookingsPage);
