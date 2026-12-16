import React from 'react';
import _ from 'lodash';
import Head from 'next/head';

import { page } from 'page-hocs';
import redirect from 'shared/redirect';
import { makeSelectLocale } from 'services/intl';
import { getNearestInstance } from 'services/api/actions';
import { makeSelectUserLanguages } from 'services/api/selectors';
import EventDetails from 'pages/EventDetails/EventDetails';
import EventJsonLd from 'components/EventJsonLd';

const interfaceLocaleSelector = makeSelectLocale();
const userLanguagesSelector = makeSelectUserLanguages();

class Event extends React.Component {
  static async getInitialProps(context) {
    const { query, store: { dispatch, getState }, asPath } = context;
    const { eventId, eventSlug: eventSlugWithLeadingDash } = query;
    const slugFromQuery = _.trimStart(eventSlugWithLeadingDash, '-');
    const slugFromQueryExist = _.every([
      _.isString(slugFromQuery),
      _.size(slugFromQuery) > 0,
    ]);

    const { payload, error } = await dispatch(getNearestInstance(eventId));
    const event = _.get(payload, 'rawResponse', {});
    const slug = _.get(event, 'slug');
    const slugExist = _.isString(slug) && _.size(slug) > 0;
    const slugsExistsAndNotEqual = _.every([
      slugFromQueryExist,
      slugExist,
      slug !== slugFromQuery,
    ]);
    const isPublished = _.get(event, 'published', false);
    const notFound = error || !isPublished;

    if (notFound || slugsExistsAndNotEqual) {
      redirect('/404', context);
    }

    if (slugExist && !slugFromQueryExist) {
      redirect(`/events/${eventId}-${slug}`, context, 301);
    }

    const state = getState();
    const interfaceLocale = interfaceLocaleSelector(state);
    const userLanguages = userLanguagesSelector(state);

    return {
      query,
      pathname: asPath,
      event,
      interfaceLocale,
      userLanguages,
    };
  }

  render() {
    const {
      query,
      pathname,
      event,
      interfaceLocale,
      userLanguages,
    } = this.props;

    return (
      <React.Fragment>
        <Head>
          <EventJsonLd
            interfaceLocale={interfaceLocale}
            userLanguages={userLanguages}
            event={event}
          />
        </Head>

        <EventDetails eventId={query.eventId} pathname={pathname} />
      </React.Fragment>
    );
  }
}

export default page()(Event);
