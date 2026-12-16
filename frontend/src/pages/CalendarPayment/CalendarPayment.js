/**
 * CalendarPayment
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector, createSelector } from 'reselect';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import moment from 'moment';
import cx from 'classnames';
import _ from 'lodash';

import { Grid } from 'components/Grid';
import Collapse from 'components/Collapse';
import ComponentLoading from 'core/components/ComponentLoading';
import FormattedPrice from 'components/FormattedPrice';
import {
  loadPricePlans,
  getCalendarPaymentUrl,
  organiserActions,
} from 'services/api/actions';
import { makeSelectPricePlans } from 'services/api/selectors';
import { DurationsEnum } from 'core/evt-enums';
import messages from './messages';
import './styles.scss';

// const locations = [
//   {
//     value: 'europe',
//     message: messages.registredInEurope,
//   },
//   {
//     value: 'russia',
//     message: messages.registredInRussia,
//   },
// ];

const propTypes = {
  loadPricePlans: PropTypes.func.isRequired,
  getPaymentUrl: PropTypes.func.isRequired,
  readEmbeddedCalendar: PropTypes.func.isRequired,
  organiserId: PropTypes.number.isRequired,

  pricePlans: PropTypes.array,
};

const defaultProps = {
  pricePlans: [],
};

class CalendarPayment extends React.PureComponent {
  constructor(props) {
    super(props);

    const initialState = props.initialState || {};

    this.calendarData = initialState.calendar;
    const checkedPlanId = initialState.pricePlanId;

    this.state = {
      checkedPlanId,
      paymentLink: initialState.paymentLink,
      // checkedLocation: locations[0].value,
      isLoading: _.some([
        _.isEmpty(initialState.paymentLink),
        _.isEmpty(props.pricePlans),
        _.isEmpty(this.calendarData),
      ]),
      paymentLinkIsLoading: _.isEmpty(initialState.paymentLink),
    };
  }

  UNSAFE_componentWillMount() {
    const {
      organiserId,
      pricePlans,
      loadPricePlans,
      readEmbeddedCalendar,
    } = this.props;
    const { checkedPlanId, isLoading } = this.state;

    if (!isLoading) return;

    readEmbeddedCalendar(organiserId).then(resp => {
      if (!resp.error) {
        this.calendarData = resp.payload;

        this.getPaymentLink(checkedPlanId);
      }

      if (_.isEmpty(pricePlans)) {
        loadPricePlans().then(() => {
          this.setState({
            isLoading: false,
          });
        });
      } else {
        this.setState({
          isLoading: false,
        });
      }
    });
  }

  getPaymentLink = planId => {
    const { getPaymentUrl } = this.props;

    getPaymentUrl(planId, this.calendarData.id).then(resp => {
      if (!resp.error) {
        const paymentLink = _.get(resp, ['payload', 'url'], '');

        this.setState({
          paymentLinkIsLoading: false,
          paymentLink,
        });
      }
    });
  };

  handlePlanClick = planId => {
    const { checkedPlanId } = this.state;

    if (checkedPlanId !== planId) {
      this.setState({
        checkedPlanId: planId,
        paymentLinkIsLoading: true,
      });

      this.getPaymentLink(planId);
    }
  };

  // handleLocationClick = e => {
  //   e.preventDefault();

  //   const { checkedLocation } = this.state;
  //   const newLocation = _.get(e, 'currentTarget.value', '');
  //   if (checkedLocation !== newLocation) {
  //     this.setState({ checkedLocation: newLocation });
  //   }
  // };

  renderPricePlans = () => {
    const { pricePlans } = this.props;
    const { checkedPlanId } = this.state;

    return pricePlans.map(plan => {
      const unitEnum = DurationsEnum.of(plan.unit);
      const withDiscount = plan.id === 4;
      const checked = checkedPlanId === plan.id;
      const containerStyleName = cx('plan', {
        'plan--checked': checked,
      });

      const renderDesc = () => {
        if (checked) {
          const validUntil = moment(this.calendarData.endsAt)
            .add(plan.duration, 'month')
            .format('D MMMM YYYY');

          return (
            <span styleName="plan__duration__desc">
              <FormattedMessage {...messages.validUntil} /> {validUntil}
            </span>
          );
        } else if (withDiscount) {
          return (
            <span styleName="plan__duration__desc plan__duration__desc--discount">
              <FormattedMessage {...messages.save} />{' '}
              <FormattedPrice value={30} currencyCode="EUR" />!
            </span>
          );
        } else {
          return null;
        }
      };

      return (
        <div
          key={plan.id}
          styleName={containerStyleName}
          onClick={() => this.handlePlanClick(plan.id)}
          role="button"
        >
          <div styleName="plan__duration">
            <span styleName="plan__duration__month">
              {plan.duration} <FormattedMessage {...unitEnum.translate} />
            </span>
            <Collapse isOpened>{renderDesc()}</Collapse>
          </div>
          <div styleName="plan__price">
            {withDiscount && (
              <span styleName="plan__price--discount">
                <FormattedPrice value={180} currencyCode="EUR" />
              </span>
            )}
            <FormattedPrice
              value={plan.cost / 100}
              currencyCode={plan.currencyIso}
            />
          </div>
        </div>
      );
    });
  };

  // renderLocations = () => {
  //   const { checkedLocation } = this.state;

  //   return (
  //     <div styleName="location-container">
  //       {locations.map(location => {
  //         const checked = checkedLocation === location.value;
  //         const buttonStyleName = cx('location-button', {
  //           'location-button--checked': checked,
  //         });

  //         return (
  //           <button
  //             styleName={buttonStyleName}
  //             key={location.value}
  //             type="button"
  //             value={location.value}
  //             onClick={this.handleLocationClick}
  //           >
  //             <FormattedMessage {...location.message} />
  //           </button>
  //         );
  //       })}
  //     </div>
  //   );
  // };

  renderPayButton = () => {
    const { checkedPlanId, paymentLink, paymentLinkIsLoading } = this.state;
    const { pricePlans } = this.props;
    const currentPlan = _.find(pricePlans, ['id', checkedPlanId]);

    return paymentLinkIsLoading ? (
      <div styleName="pay-button">
        <ComponentLoading />
      </div>
    ) : (
      <a href={paymentLink} styleName="pay-button pay-button--active">
        <FormattedMessage {...messages.pay} />{' '}
        <FormattedPrice
          value={currentPlan.cost / 100}
          currencyCode={currentPlan.currencyIso}
        />
      </a>
    );
  };

  renderMain() {
    return (
      <div styleName="container">
        <h1>
          <FormattedMessage {...messages.header} />
        </h1>
        <p>
          <FormattedHTMLMessage {...messages.description} />
        </p>
        <div styleName="plans-container">{this.renderPricePlans()}</div>

        {/* <h1>
          <FormattedMessage {...messages.myOrganisationLocation} />
        </h1>
        <p>
          <FormattedHTMLMessage {...messages.locationDesc} />
        </p>
        {this.renderLocations()} */}

        {this.renderPayButton()}
      </div>
    );
  }

  render() {
    const { isLoading } = this.state;

    return (
      <Grid maxWidth={1128} wide>
        {isLoading ? <ComponentLoading /> : this.renderMain()}
      </Grid>
    );
  }
}

CalendarPayment.propTypes = propTypes;
CalendarPayment.defaultProps = defaultProps;

const sortedPricePlansSelector = createSelector(makeSelectPricePlans(), plans =>
  _.sortBy(plans, ['unit', 'duration']),
);

const mapStateToProps = createStructuredSelector({
  pricePlans: sortedPricePlansSelector,
});

function mapDispatchToProps(dispatch) {
  return {
    loadPricePlans: () => dispatch(loadPricePlans()),
    getPaymentUrl: (planId, calendarId) =>
      dispatch(getCalendarPaymentUrl(planId, calendarId)),
    readEmbeddedCalendar: organiserId =>
      dispatch(organiserActions.readEmbeddedCalendar(organiserId)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(CalendarPayment);
