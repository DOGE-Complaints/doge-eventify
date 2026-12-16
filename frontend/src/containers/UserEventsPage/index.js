/**
 *
 * UserEventsPage
 */

import PropTypes from 'prop-types';

import React from 'react';
import { intlShape, injectIntl, FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import Helmet from 'react-helmet';
import { createStructuredSelector, createSelector } from 'reselect';
import { compose } from 'recompose';
import _ from 'lodash';

import { replace } from 'core/router';
import Redirect from 'containers/Redirect';
import UserEventsOrganiserDropdown from 'components/UserEventsOrganiserDropdown';
import Icon from 'components/Icon';
import Link from 'containers/Link';
import ComponentLoading from 'core/components/ComponentLoading';
import AddEventButton from 'components/AddEventButton';
import UserEventsList from 'components/UserEventsList';
import { Grid } from 'components/Grid';
import {
  makeSelectUserOrganisers,
  makeSelectUserOrganisersCount,
  makeSelectActiveOrganiserId,
  makeSelectHydratedEvents,
} from 'services/api/selectors';
import {
  changeActiveOrganiserId,
  loadUserOrganisers,
} from 'services/api/actions';
import { phrases } from 'commonMessages';
import ticketsPhotoSrc from './images/tickets-circle.svg';
// TODO: resolve abs styles
import btnStyle from '../../components/Button/styles.scss';
import messages from './messages';
import noEventsStyle from './styles.scss';

export class UserEventsPage extends React.PureComponent {
  constructor(props) {
    super(props);

    const { organisersCount, organisers } = this.props;
    const userHaveOrganisers =
      !_.isNull(organisersCount) && organisersCount > 0;

    this.state = {
      organisersLoaded:
        userHaveOrganisers && _.isArray(organisers) && organisers.length > 0,
    };
  }

  componentDidMount() {
    if (!this.state.organisersLoaded) {
      this.props.loadOrganiserEvents().then(() => {
        this.setState({
          organisersLoaded: true,
        });
      });
    }

    const organiserId = this.getOrganiserId();
    if (this.props.activeOrganiserId !== organiserId) {
      this.props.changeActiveOrganiserId(parseInt(organiserId, 10));
    }
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const organiserId = this.getOrganiserId(nextProps);
    if (this.props.activeOrganiserId !== organiserId) {
      this.props.changeActiveOrganiserId(parseInt(organiserId, 10));
    }
  }

  getOrganiserId = props => {
    const source = props || this.props;
    const { query: { organiserId } } = source;
    return organiserId;
  };

  getActiveOrganiserId({ organisers, query }) {
    const defaultOrganiserId = _.get(_.first(organisers), 'id');
    const id = _.get(query, 'organiserId', defaultOrganiserId);
    return _.toNumber(id);
  }

  checkUserHasOrganiser({ organisersIds, organiserId }) {
    return organisersIds.includes(organiserId);
  }

  render() {
    const {
      organisers,
      query,
      onOrganiserChange,
      organisersIds,
      eventsByOrganiserId,
      intl: { formatMessage },
    } = this.props;
    if (!this.state.organisersLoaded) {
      return <ComponentLoading fullPage />;
    }
    const userHasOrganisers = _.isArray(organisers) && organisers.length > 0;
    const activeOrganiserId = this.getActiveOrganiserId({ organisers, query });
    const userHasActiveOrganiser = this.checkUserHasOrganiser({
      organisersIds,
      organiserId: activeOrganiserId,
    });
    let activeOrganiserEvents = [];
    const activeOrganiser = _.find(organisers, ['id', activeOrganiserId]);
    if (userHasActiveOrganiser) {
      activeOrganiserEvents = _.get(eventsByOrganiserId, activeOrganiserId, []);
    }
    const btnClasses = `${btnStyle['btn-success']} ${
      btnStyle['btn--theme-fill']
    }`;

    return (
      <Grid maxWidth={1138}>
        <Helmet title={formatMessage(messages.metaTitle)} />

        {userHasOrganisers ? (
          <div>
            {userHasActiveOrganiser ? (
              <div>
                <div className={noEventsStyle.header}>
                  <UserEventsOrganiserDropdown
                    organisers={organisers}
                    activeId={activeOrganiserId}
                    onChange={onOrganiserChange}
                  />
                  <Link
                    to={`/my-calendar/${activeOrganiserId}`}
                    className={noEventsStyle['my-calendar-link']}
                  >
                    <Icon
                      name="cal"
                      color="green"
                      fontSize="16px"
                      className={noEventsStyle['cal-icon']}
                    />
                    <FormattedMessage {...phrases.myCalendar} />
                  </Link>
                  <div className={noEventsStyle['header__links']}>
                    <AddEventButton organiserId={activeOrganiserId} />
                    <Link
                      to={`/edit-organiser/${activeOrganiser.id}`}
                      className={noEventsStyle['header__link']}
                    >
                      <Icon
                        name="pen"
                        color="inherit"
                        fontSize="15px"
                        containerClassName={noEventsStyle['header__icon']}
                      />
                      <FormattedMessage {...messages.editProfile} />
                    </Link>
                  </div>
                </div>
                {activeOrganiserEvents.length > 0 ? (
                  <UserEventsList events={activeOrganiserEvents} />
                ) : (
                  <div className={noEventsStyle['no-events']}>
                    <img
                      src={ticketsPhotoSrc}
                      className={noEventsStyle['no-events__icon']}
                      alt="No events"
                      width={98}
                      height={98}
                    />
                    <p className={noEventsStyle['no-events__text']}>
                      <FormattedMessage {...messages.noEvents} />
                    </p>
                    <Link
                      to={`/add-event?organiser=${activeOrganiserId}`}
                      className={btnClasses}
                    >
                      <FormattedMessage {...messages.createEvent} />
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <Redirect to="/my-events" />
            )}
          </div>
        ) : (
          <span>You dont have any organisers.</span>
        )}
      </Grid>
    );
  }
}

UserEventsPage.propTypes = {
  intl: intlShape.isRequired,
  onOrganiserChange: PropTypes.func.isRequired,
  loadOrganiserEvents: PropTypes.func.isRequired,
  changeActiveOrganiserId: PropTypes.func.isRequired,
  organisersIds: PropTypes.arrayOf(PropTypes.number).isRequired,

  eventsByOrganiserId: PropTypes.object,
  organisers: PropTypes.arrayOf(PropTypes.object),
  organisersCount: PropTypes.number,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  query: PropTypes.object.isRequired,
};

UserEventsPage.defaultProps = {
  eventsByOrganiserId: {},
  organisers: null,
  organisersCount: null,
  activeOrganiserId: null,
};

const organisersIdsSelector = createSelector(
  makeSelectUserOrganisers(),
  organisers => (_.isArray(organisers) ? _.map(organisers, 'id') : []),
);

const eventsByOrganiserIdSelector = createSelector(
  makeSelectHydratedEvents(),
  events => _.groupBy(events, 'organiserId'),
);

const mapStateToProps = createStructuredSelector({
  organisers: makeSelectUserOrganisers(),
  organisersCount: makeSelectUserOrganisersCount(),
  organisersIds: organisersIdsSelector,
  activeOrganiserId: makeSelectActiveOrganiserId(),
  eventsByOrganiserId: eventsByOrganiserIdSelector,
});

function mapDispatchToProps(dispatch) {
  return {
    onOrganiserChange(organiserId) {
      dispatch(replace(`/my-events/${organiserId}`));
    },
    loadOrganiserEvents() {
      return dispatch(loadUserOrganisers());
    },
    changeActiveOrganiserId(organiserId) {
      return dispatch(changeActiveOrganiserId(organiserId));
    },
  };
}

export default compose(
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
)(UserEventsPage);
