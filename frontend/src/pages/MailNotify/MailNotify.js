/**
 * MailNotify
 */

import PropTypes from 'prop-types';
import React from 'react';
import { connect } from 'react-redux';
import {
  injectIntl,
  intlShape,
  FormattedMessage,
  FormattedHTMLMessage,
} from 'react-intl';
import { createSelector } from 'reselect';
import Helmet from 'react-helmet';
import { compose } from 'recompose';
import _ from 'lodash';

import { notifications, notificationTitles } from 'commonMessages';
import { makeSelectHydratedEvents } from 'services/api/selectors';
import { organiserActions, loadUserOrganisers } from 'services/api/actions';
import { ReviewStatusEnum } from 'core/evt-enums';
import { actions as modalActions } from 'containers/ModalProvider';
import { makeSelectLocale } from 'services/intl';
import { notificationsEvents } from 'core/notifications';
import Translate from 'containers/Translate';
import Button from 'components/Button';
import FieldError from 'components/FieldError';
import Icon from 'components/Icon';
import { Grid } from 'components/Grid';
import Link from 'containers/Link';
import SelectEventsDialog from 'components/SelectEventsDialog';
import MailNotifyForm from './Form';
import messages from './messages';
import './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  loadOrganiser: PropTypes.func.isRequired,
  loadOrganiserEvents: PropTypes.func.isRequired,
  showSelectEventsModal: PropTypes.func.isRequired,
  emailToSubscribers: PropTypes.func.isRequired,
  organiserId: PropTypes.number.isRequired,
  locale: PropTypes.string.isRequired,

  eventsByOrganiserId: PropTypes.array,
};

const defaultProps = {
  eventsByOrganiserId: [],
};

class MailNotify extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      organiser: props.initialOrganiserState,
      selectedEvents: [],
      bothSubmittedFieldsEmpty: false,
    };
  }

  componentDidMount() {
    const { organiserId } = this.props;

    if (!_.isEmpty(this.state.organiser)) return;

    const promises = [
      this.props.loadOrganiser(organiserId),
      this.props.loadOrganiserEvents(),
    ];

    Promise.all(promises).then(responses => {
      const organiser = _.get(responses[0], ['payload', 'rawResponse']);

      this.setState({
        organiser,
      });
    });
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    const { organiserId } = this.props;
    const nextOrganiserId = nextProps.organiserId;

    if (organiserId !== nextOrganiserId) {
      this.setState({
        organiser: {},
        selectedEvents: [],
        bothSubmittedFieldsEmpty: false,
      });

      const promises = [
        this.props.loadOrganiser(nextOrganiserId),
        this.props.loadOrganiserEvents(),
      ];

      Promise.all(promises).then(responses => {
        const organiser = _.get(responses[0], ['payload', 'rawResponse']);

        this.setState({
          organiser,
        });
      });
    }
  }

  handleSaveEvents = ids => {
    const selectedEvents = this.props.eventsByOrganiserId.filter(event =>
      _.includes(ids, event.id),
    );

    this.setState({
      selectedEvents,
    });
  };

  handleDeleteBtnClick = e => {
    e.preventDefault();

    const id = +e.currentTarget.value;
    const selectedEvents = this.state.selectedEvents.filter(
      event => event.id !== id,
    );

    this.setState({
      selectedEvents,
    });
  };

  handleFormSubmit = values => {
    const { organiserId, locale, emailToSubscribers } = this.props;
    const { selectedEvents } = this.state;

    if (_.isEmpty(selectedEvents) && _.isNil(values.message)) {
      this.setState({
        bothSubmittedFieldsEmpty: true,
      });

      return Promise.reject(new Error(''));
    }

    const data = {
      text: {
        [locale]: _.get(values, 'message', ''),
      },
      events: _.map(selectedEvents, 'id'),
    };

    return emailToSubscribers({
      organiserId,
      data,
    }).then(({ payload, error }) => {
      if (error) {
        return Promise.reject(payload);
      }

      return Promise.resolve(payload);
    });
  };

  handleFormSubmitSuccess = (values, dispatch, form) => {
    form.reset();

    this.setState({
      selectedEvents: [],
      bothSubmittedFieldsEmpty: false,
    });

    notificationsEvents.addNotification({
      title: <FormattedMessage {...notifications.msgSuccessfullySent} />,
      status: 'success',
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  handleFormSubmitFail = (result, d, error) => {
    notificationsEvents.addNotification({
      title: <FormattedMessage {...notificationTitles.error} />,
      message: _.get(error, 'message', ''),
      status: 'error',
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  showSelectEventsModal = () => {
    const events = this.props.eventsByOrganiserId;
    const selectedIds = this.state.selectedEvents.map(event => event.id);

    this.props.showSelectEventsModal(
      events,
      selectedIds,
      this.handleSaveEvents,
    );
  };

  renderSelectedEvents = () => {
    const { selectedEvents } = this.state;

    if (_.isEmpty(selectedEvents)) return null;

    return (
      <div styleName="selected-events">
        <div styleName="selected-events_header">
          <FormattedMessage {...messages.selectedEvents} />
        </div>

        {selectedEvents.map(event => (
          <div key={event.id} styleName="selected-event">
            <Link to={`/edit-event/${event.id}`} target="_blank">
              <Translate value={event.title} />
            </Link>
            <Icon
              name="trash-alt"
              source="fa"
              fontSize="20px"
              styleName="trash-button"
              value={event.id}
              onClick={this.handleDeleteBtnClick}
              button
            />
          </div>
        ))}
      </div>
    );
  };

  renderValidationError = () => {
    const { bothSubmittedFieldsEmpty } = this.state;

    if (bothSubmittedFieldsEmpty) {
      return (
        <FieldError styleName="validation-error-msg">
          <FormattedMessage {...messages.validationError} />
        </FieldError>
      );
    }

    return null;
  };

  render() {
    const { organiser } = this.state;
    const followers = _.size(_.get(organiser, 'followers', []));
    const disableControls = followers <= 0;

    return (
      <Grid maxWidth={700} wide>
        <div styleName="container">
          <h1>
            <FormattedMessage {...messages.headerNotify} />
          </h1>

          <p>
            <FormattedHTMLMessage
              {...messages.descPart1}
              values={{ followers }}
            />
          </p>
          <p>
            <FormattedMessage {...messages.descPart2} />
          </p>

          {false && (
            <p>
              <Link to="/test">
                <FormattedMessage {...messages.howToBringLink} />
              </Link>
            </p>
          )}

          {this.renderSelectedEvents()}

          <Button
            type="success"
            onClick={this.showSelectEventsModal}
            styleName="button"
            disabled={disableControls}
          >
            <FormattedMessage {...messages.selectEvents} />
          </Button>

          <MailNotifyForm
            onSubmit={this.handleFormSubmit}
            onSubmitSuccess={this.handleFormSubmitSuccess}
            onSubmitFail={this.handleFormSubmitFail}
            disabled={disableControls}
          />

          {this.renderValidationError()}
        </div>
      </Grid>
    );
  }
}

MailNotify.propTypes = propTypes;
MailNotify.defaultProps = defaultProps;

const organiserIdSelector = (state, props) =>
  _.toNumber(_.get(props, 'organiserId'));

const eventsByOrganiserIdSelector = createSelector(
  organiserIdSelector,
  makeSelectHydratedEvents(),
  (organiserId, events) =>
    events.filter(
      event =>
        event.published &&
        event.status === ReviewStatusEnum.APPROVED.name &&
        event.organiserId === organiserId,
    ),
);

const localeSelector = makeSelectLocale();

function mapStateToProps(state, props) {
  return {
    eventsByOrganiserId: eventsByOrganiserIdSelector(state, props),
    locale: localeSelector(state),
  };
}

const mapDispatchToProps = dispatch => ({
  showSelectEventsModal: (events, selectedIds, onSave) =>
    dispatch(
      modalActions.showModal({
        component: SelectEventsDialog,
        events,
        selectedIds,
        onSave,
      }),
    ),
  loadOrganiser: id => dispatch(organiserActions.loadById(id)),
  loadOrganiserEvents() {
    return dispatch(loadUserOrganisers());
  },
  emailToSubscribers({ organiserId, data }) {
    return dispatch(organiserActions.emailToSubscribers({ organiserId, data }));
  },
});

export default compose(
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
)(MailNotify);
