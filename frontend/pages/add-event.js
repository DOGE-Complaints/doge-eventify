import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import AddEvent from 'containers/AddEvent';
import {
  changeEventLanguagesSelectVisibility,
  changeDefaultDuration,
} from 'containers/AddEvent/actions';
import redirect from 'shared/redirect';
import {
  urlActions,
  eventActions,
  organiserActions,
  changeActiveOrganiserId,
} from 'services/api/actions';
import {
  makeSelectOrganisers,
  makeSelectUserOrganisers,
  makeSelectIsAuthenticated,
  makeSelectUserIsAdmin,
} from 'services/api/selectors';
import { changeLangs as changeContentEditLangs } from 'containers/ContentEditLangs/actions';

const isAuthenticatedSelector = makeSelectIsAuthenticated();
const userOrganisersSelector = makeSelectUserOrganisers();
const userIsAdminSelector = makeSelectUserIsAdmin();
const organisersSelector = makeSelectOrganisers();

class AddEventPage extends React.Component {
  static async getInitialProps(ctx) {
    const { query, store: { dispatch, getState } } = ctx;
    const { eventId } = query;
    const isNewEvent = !eventId;
    const queryOrganiserId = _.parseInt(query.organiser);
    const showPreview = _.get(query, 'showPreview', false);

    const state = getState();
    const isAuthenticated = isAuthenticatedSelector(state);
    const userOrganisers = userOrganisersSelector(state);

    let organiserId = null;
    let event = null;
    let contentLanguages;

    if (!isAuthenticated) {
      return redirect('/events?showCreateOrganiser=true', ctx);
    }

    if (isNewEvent) {
      if (!_.isNaN(queryOrganiserId)) {
        organiserId = queryOrganiserId;
      } else {
        // autoselect if only 1 organiser
        if (_.size(userOrganisers) === 1) {
          organiserId = _.get(userOrganisers, 'organisers.0.id');
        }
      }

      // Extract content languages from active organiser languages/title
      const activeOrganiser = _.get(organisersSelector(state), organiserId);
      if (organiserId && activeOrganiser) {
        contentLanguages = _.isEmpty(activeOrganiser.languages)
          ? _.keys(activeOrganiser.title)
          : activeOrganiser.languages;
      }
    } else {
      const userOrganisersIds = _.map(userOrganisers, 'id');
      const userIsAdmin = userIsAdminSelector(state);

      const eventResp = await dispatch(eventActions.loadById(eventId));
      if (eventResp.error) return redirect('/my-events');

      event = _.get(eventResp, 'payload.rawResponse');
      const eventOrganiserId = _.get(event, 'organiserId');
      const userHasEventOrganiser = _.includes(
        userOrganisersIds,
        eventOrganiserId,
      );

      // If organiser in user or user admin
      // change active organiser to event organiser
      if (userHasEventOrganiser || userIsAdmin) {
        organiserId = eventOrganiserId;

        // If event organiser not in user, but user admin -> load organiser and allow edit event
        if (!userHasEventOrganiser) {
          await dispatch(organiserActions.loadById(organiserId));
        }
      } else {
        return redirect('/my-events');
      }

      // Hide languages field if event languages does not matter
      if (_.isNil(_.get(event, 'languages'))) {
        dispatch(changeEventLanguagesSelectVisibility(false));
      }

      // Update default duration by first instance
      const firstInstance = _.get(event, 'instances.0');
      const defaultDuration = _.get(firstInstance, 'duration') || 60;
      await dispatch(changeDefaultDuration(defaultDuration));

      // Extract content languages from event title
      contentLanguages = _.keys(event.title);
    }

    if (organiserId) {
      await dispatch(changeActiveOrganiserId(organiserId));
    }

    if (!_.isEmpty(contentLanguages)) {
      dispatch(changeContentEditLangs(contentLanguages));
    }

    await dispatch(urlActions.load());

    return {
      eventId,
      showPreview,
    };
  }

  render() {
    const { eventId: eventIdAsStr, showPreview } = this.props;
    const eventId = eventIdAsStr ? _.parseInt(eventIdAsStr) : null;

    return <AddEvent eventId={eventId} showPreview={showPreview} />;
  }
}

export default page({
  requiredAuth: true,
  loadData: {
    formats: true,
    tags: true,
    userOrganisers: true,
  },
})(AddEventPage);
