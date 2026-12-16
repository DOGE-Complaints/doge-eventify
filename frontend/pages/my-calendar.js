import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import { organiserActions } from 'services/api/actions';
import MyCalendar from 'pages/MyCalendar/MyCalendarPage';

class MyCalendarPage extends React.Component {
  static async getInitialProps(context) {
    const { store: { dispatch }, query } = context;
    const { organiserId, paymentStatus } = query;

    const { payload, error } = await dispatch(
      organiserActions.readEmbeddedCalendar(organiserId),
    );

    return {
      organiserId,
      paymentStatus,
      calendar: error ? null : payload,
    };
  }

  render() {
    const { organiserId, paymentStatus, calendar } = this.props;
    return (
      <MyCalendar
        organiserId={_.parseInt(organiserId)}
        paymentStatus={paymentStatus}
        calendar={calendar}
      />
    );
  }
}

export default page({
  requiredAuth: true,
})(MyCalendarPage);
