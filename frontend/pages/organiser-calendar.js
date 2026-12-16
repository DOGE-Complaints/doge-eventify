import React from 'react';
import _ from 'lodash';
import axios from 'axios';

import EvtConfig from 'core/evt-config';
import { page } from 'page-hocs';
import OrganiserCalendar from 'containers/OrganiserCalendarPage';

class OrganiserCalendarPage extends React.Component {
  static async getInitialProps(context) {
    const { query } = context;
    const { organiserCalendarToken } = query;

    let organiserId = null;
    let calendarEnabled = false;
    let error = false;

    if (!_.isEmpty(organiserCalendarToken)) {
      const calendarResp = await axios.get(
        `${EvtConfig.stage.apiRootUrl}/calendars/${organiserCalendarToken}`,
      );

      if (
        calendarResp.status >= 200 &&
        calendarResp.status < 400 &&
        _.has(calendarResp.data, 'organiser.id')
      ) {
        if (_.get(calendarResp.data, 'enabled', false)) {
          calendarEnabled = true;
          organiserId = _.parseInt(_.get(calendarResp.data, 'organiser.id'));
        }
      } else {
        error = true;
      }
    }

    return {
      organiserCalendarToken,
      initialState: {
        organiserId,
        calendarEnabled,
        error,
      },
    };
  }

  render() {
    const { organiserCalendarToken, initialState } = this.props;

    return (
      <OrganiserCalendar
        organiserCalendarToken={organiserCalendarToken}
        initialState={initialState}
      />
    );
  }
}

export default page({
  loadData: {
    tags: true,
    formats: true,
  },
  layout: false,
})(OrganiserCalendarPage);
