import React from 'react';
import _ from 'lodash';

import { page } from 'page-hocs';
import {
  loadPricePlans,
  getCalendarPaymentUrl,
  organiserActions,
} from 'services/api/actions';
import { makeSelectPricePlans } from 'services/api/selectors';
import CalendarPayment from 'pages/CalendarPayment/CalendarPayment';

const pricePlansSelector = makeSelectPricePlans();

class CalendarPaymentPage extends React.Component {
  static async getInitialProps(context) {
    const { store: { dispatch, getState }, query } = context;
    const { organiserId, planId } = query;

    if (_.isEmpty(pricePlansSelector(getState()))) {
      await dispatch(loadPricePlans());
    }

    const pricePlanId = _.parseInt(planId || 2);
    let paymentLink = null;

    const calendarResp = await dispatch(
      organiserActions.readEmbeddedCalendar(organiserId),
    );

    if (!calendarResp.error) {
      const paymentLinkResp = await dispatch(
        getCalendarPaymentUrl(pricePlanId, calendarResp.payload.id),
      );
      if (!paymentLinkResp.error) {
        paymentLink = _.get(paymentLinkResp, 'payload.url', '');
      }
    }

    return {
      organiserId,
      calendar: calendarResp.error ? null : calendarResp.payload,
      paymentLink,
      pricePlanId,
    };
  }

  render() {
    const { organiserId, calendar, paymentLink, pricePlanId } = this.props;
    return (
      <CalendarPayment
        organiserId={_.parseInt(organiserId)}
        initialState={{ calendar, paymentLink, pricePlanId }}
      />
    );
  }
}

export default page({
  requiredAuth: true,
})(CalendarPaymentPage);
