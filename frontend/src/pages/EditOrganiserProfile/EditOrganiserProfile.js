/**
 * EditOrganiserProfile
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import {
  getFormValues,
  initialize,
  reset,
  submit,
  startSubmit,
  stopSubmit,
  SubmissionError,
  getFormSubmitErrors,
} from 'redux-form';
import Helmet from 'react-helmet';
import { compose } from 'recompose';
import _ from 'lodash';

import { Grid, Row, Col } from 'components/Grid';
import ComponentLoading from 'core/components/ComponentLoading';
import { actions } from 'containers/ModalProvider';
import { ReviewStatusEnum } from 'core/evt-enums';
import {
  organiserActions,
  changeActiveOrganiserId,
} from 'services/api/actions';
import {
  makeSelectOrganisers,
  makeSelectActiveOrganiserId,
  makeSelectHolidayBreaks,
  makeSelectPaymentOptions,
  makeSelectPriceCategories,
  makeSelectContacts,
  makeSelectUserIsAdmin,
} from 'services/api/selectors';
import nullingRemovedObjKeys from 'utils/nullingRemovedObjKeys';
import { notificationsEvents } from 'core/notifications';
import {
  notifications,
  notificationTitles,
  validationMessages,
  actionsMessages,
} from 'commonMessages';
import btnMessages from 'components/AddEventStickyButtons/messages';
import Button from 'components/Button';
import EditOrganiserForm from './Form';
import validate from './validation';
import messages from './messages';

const defaultFormValues = {
  languages: ['en'],
  activeLang: 'en',
};

const propTypes = {
  intl: intlShape.isRequired,
  organiserId: PropTypes.number.isRequired,
  fetch: PropTypes.func.isRequired,
  changeActiveOrganiserId: PropTypes.func.isRequired,
  updateOrganiser: PropTypes.func.isRequired,
  onWithdrawFromReview: PropTypes.func.isRequired,
  onSendToReview: PropTypes.func.isRequired,
  onPublish: PropTypes.func.isRequired,
  onUnpublish: PropTypes.func.isRequired,
  onApproveAndPublish: PropTypes.func.isRequired,
  onDisapprove: PropTypes.func.isRequired,
  startSubmitForm: PropTypes.func.isRequired,
  stopSubmitForm: PropTypes.func.isRequired,
  initializeForm: PropTypes.func.isRequired,
  submitForm: PropTypes.func.isRequired,
  resetForm: PropTypes.func.isRequired,

  holidayBreaks: PropTypes.array,
  priceCategories: PropTypes.array,
  contacts: PropTypes.array,
  paymentOptions: PropTypes.array,
  activeOrganiserId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  organiser: PropTypes.object,
  showWarningDialog: PropTypes.func,
  formValues: PropTypes.object,
  submitErrors: PropTypes.object,
  userIsAdmin: PropTypes.bool,
};
const defaultProps = {
  holidayBreaks: [],
  priceCategories: [],
  contacts: [],
  paymentOptions: [],
  activeOrganiserId: null,
  organiser: null,
  showWarningDialog: _.noop,
  formValues: null,
  submitErrors: null,
  userIsAdmin: false,
};

const organiserRequestFields = [
  'title',
  'description',
  'alias',
  'languages',
  'activityTypes',
  'tags',
  'images',
  'coverMediaId',
];
const convertEntitiesToIds = values =>
  _.isArray(values) ? values.map(o => (_.isObject(o) ? o.id : o)) : undefined;

export class EditOrganiserProfile extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      organiserStatus: _.get(this.props, 'organiser.status', null),
      organiserPublished: _.get(this.props, 'organiser.published'),
      aliasStatus: null,
    };
  }

  componentDidMount() {
    const { activeOrganiserId, organiser } = this.props;
    const organiserId = this.getOrganiserId();

    if (!organiser) {
      this.props
        .fetch(this.getOrganiserId())
        .then(this.updateOrganiserPubAndStatus);
    }

    if (organiserId !== activeOrganiserId) {
      this.props.changeActiveOrganiserId(organiserId);
    }
  }

  getOrganiserId = props => {
    const source = props || this.props;
    return source.organiserId;
  };

  mapFormValuesToRequestData = values => {
    const { organiser } = this.props;
    const filteredValues = _.pick(values, organiserRequestFields);
    const languages = _.get(filteredValues, 'languages', []);
    const oldTitle = _.get(organiser, 'title');
    const oldDescription = _.get(organiser, 'description');
    const newTitle = _.pick(_.get(filteredValues, 'title', {}), languages);
    const newDescription = _.pick(
      _.get(filteredValues, 'description', {}),
      languages,
    );

    return {
      ...filteredValues,
      title: nullingRemovedObjKeys(newTitle, oldTitle),
      description: nullingRemovedObjKeys(newDescription, oldDescription),
      tags: _.isArray(filteredValues.tags)
        ? filteredValues.tags.map(tag => {
            if (_.has(tag, 'id')) {
              return tag.id;
            } else if (_.isNumber(tag) || _.isString(tag)) {
              return tag;
            }

            return _.pick({ ...tag, ..._.get(tag, 'data', {}) }, [
              'id',
              'title',
            ]);
          })
        : undefined,
      images: convertEntitiesToIds(filteredValues.images),
    };
  };

  handleSubmitForm = values => {
    const orgId = this.getOrganiserId();

    const validationErrors = this.validate(['alias']);

    if (validationErrors && !_.isEmpty(validationErrors)) {
      throw new SubmissionError(validationErrors);
    }

    if (orgId) {
      const requestData = this.mapFormValuesToRequestData(values);

      return this.props.updateOrganiser(orgId, requestData).then(resp => {
        this.showNotificationAfterSave();
        return this.updateOrganiserPubAndStatus(resp);
      });
    }
    return false;
  };

  handlePublish = () => {
    const {
      startSubmitForm,
      updateOrganiser,
      onPublish,
      formValues,
    } = this.props;
    const orgId = this.getOrganiserId();
    const requestData = this.mapFormValuesToRequestData(formValues);

    startSubmitForm();

    return updateOrganiser(orgId, requestData)
      .then(() => onPublish(orgId))
      .then(resp => {
        this.showNotificationAfterPublish();
        return this.handleUpdateStatus(resp);
      });
  };

  handleUnpublish = () => {
    const orgId = this.getOrganiserId();
    this.props.startSubmitForm();
    this.props.onUnpublish(orgId).then(resp => {
      this.showNotificationAfterUnpublish();
      return this.handleUpdateStatus(resp);
    });
  };

  handleWithdrawFromReview = () => {
    const orgId = this.getOrganiserId();
    this.props.startSubmitForm();
    this.props.onWithdrawFromReview(orgId).then(resp => {
      this.showNotificationAfterWithdrawFromReview();
      return this.handleUpdateStatus(resp);
    });
  };

  handleSendToReview = () => {
    const { formValues, onSendToReview } = this.props;
    const orgId = this.getOrganiserId();

    this.props.startSubmitForm();

    const validationErrors = this.validate();

    if (validationErrors && !_.isEmpty(validationErrors)) {
      this.showNotificationAfterValidationError();
      return this.props.stopSubmitForm(validationErrors);
    }

    return this.handleSubmitForm(formValues).then(({ error }) => {
      if (!error) {
        onSendToReview(orgId).then(resp => {
          this.showNotificationAfterSendToReview();
          return this.handleUpdateStatus(resp);
        });
      }
    });
  };

  handleApproveAndPublish = () => {
    const {
      startSubmitForm,
      updateOrganiser,
      onApproveAndPublish,
      formValues,
    } = this.props;
    const orgId = this.getOrganiserId();
    const requestData = this.mapFormValuesToRequestData(formValues);

    startSubmitForm();

    return updateOrganiser(orgId, requestData)
      .then(() => onApproveAndPublish(orgId))
      .then(resp => this.handleUpdateStatus(resp));
  };

  handleDisapprove = (ignoreResponse = false) => {
    const orgId = this.getOrganiserId();
    this.props.startSubmitForm();

    return this.props.onDisapprove(orgId).then(resp => {
      if (!ignoreResponse) {
        this.handleUpdateStatus(resp);
      }

      return resp;
    });
  };

  handleUpdateStatus = action => {
    const rawResp = _.get(action, ['payload', 'rawResponse'], {});
    this.updateOrganiserPubAndStatus(action);

    return this.props.initializeForm({
      ...this.props.formValues,
      ...rawResp,
      tags: convertEntitiesToIds(rawResp.tags),
      images: convertEntitiesToIds(rawResp.images),
      url: convertEntitiesToIds(rawResp.url),
      videoUrls: convertEntitiesToIds(rawResp.videoUrls),
      contacts: convertEntitiesToIds(rawResp.contacts),
      holidayBreaks: convertEntitiesToIds(rawResp.holidayBreaks),
      paymentOptions: convertEntitiesToIds(rawResp.paymentOptions),
      priceCategories: convertEntitiesToIds(rawResp.priceCategories),
    });
  };

  handleSubmitFail = (errors, dispatch, submitError) => {
    notificationsEvents.addNotification({
      title: <FormattedMessage {...notificationTitles.error} />,
      message: submitError.message,
      status: 'error',
      dismissible: true,
      dismissAfter: 5000,
    });
  };

  handleAliasStatusChange = aliasStatus => {
    const { submitErrors, stopSubmitForm } = this.props;

    this.setState({
      aliasStatus,
    });

    if (_.has(submitErrors, 'alias')) {
      const newAliasError = _.get(this.validate(['alias']), 'alias');

      const newErrors = _.isString(newAliasError)
        ? { ...submitErrors, alias: newAliasError }
        : _.omit(submitErrors, ['alias']);
      stopSubmitForm(newErrors);
    }
  };

  updateOrganiserPubAndStatus = ({ payload, error }) => {
    if (!error) {
      this.setState({
        organiserStatus: _.get(payload, ['rawResponse', 'status']) || 'NULL',
        organiserPublished: _.get(payload, ['rawResponse', 'published']),
      });
    }

    this.props.stopSubmitForm();

    return { payload, error };
  };

  showNotificationAfterSave = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: <FormattedMessage {...notifications.savedSuccessfully} />,
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  showNotificationAfterSendToReview = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: <FormattedMessage {...messages.sentToReviewNotification} />,
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  showNotificationAfterWithdrawFromReview = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: (
        <FormattedMessage {...messages.withdrawFromReviewNotification} />
      ),
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  showNotificationAfterPublish = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: <FormattedMessage {...messages.publishNotification} />,
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  showNotificationAfterUnpublish = () => {
    notificationsEvents.addNotification({
      status: 'success',
      message: <FormattedMessage {...messages.unpublishNotification} />,
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  showNotificationAfterValidationError = () => {
    notificationsEvents.addNotification({
      title: <FormattedMessage {...notificationTitles.error} />,
      message: (
        <FormattedMessage {...validationMessages.submitValidationFailed} />
      ),
      status: 'error',
      dismissible: true,
      dismissAfter: 5000,
    });
  };

  validate = whitelist => {
    const { formValues, contacts } = this.props;

    return validate(
      {
        ...formValues,
        aliasStatus: this.state.aliasStatus,
        contacts,
      },
      { whitelist },
    );
  };

  formBlocked = () => {
    const { userIsAdmin, organiser } = this.props;
    const { organiserStatus, organiserPublished } = this.state;
    const status = organiserStatus || organiser.status;

    return _.some([status === ReviewStatusEnum.IN_REVIEW.name && !userIsAdmin]);
  };

  checkFormValuesNeedReview = () => {
    const { formValues, organiser } = this.props;
    const initialValues = {
      ...defaultFormValues,
      ...organiser,
    };
    const testFields = ['title', 'description', 'tags', 'images'];

    return testFields.some(
      fieldName =>
        !_.isEqual(
          _.get(formValues, fieldName),
          _.get(initialValues, fieldName),
        ),
    );
  };

  showWarningDialog = cb => {
    if (this.checkFormValuesNeedReview()) {
      this.props.showWarningDialog({
        children: ({ hideModal }) => (
          <div>
            <p>
              <FormattedMessage {...messages.importantChangesNotification} />
            </p>
            <Row middle="xs">
              <Col xs={4}>
                <Button
                  type="success"
                  onClick={() => {
                    hideModal();
                    this.handleSendToReview();
                  }}
                  wide
                >
                  <FormattedMessage {...actionsMessages.saveAndReview} />
                </Button>
              </Col>
              <Col xs={4}>
                <Button
                  type="success"
                  onClick={() => {
                    hideModal();
                    this.handleDisapprove(true).then(() => {
                      this.props.submitForm();
                    });
                  }}
                  wide
                >
                  <FormattedMessage {...btnMessages.saveDraft} />
                </Button>
              </Col>
              <Col xs={4}>
                <Button
                  type="default"
                  onClick={() => {
                    this.props.resetForm();
                    hideModal();
                  }}
                  wide
                >
                  <FormattedMessage {...actionsMessages.cancelChanges} />
                </Button>
              </Col>
            </Row>
          </div>
        ),
      });
    } else if (_.isFunction(cb)) {
      cb();
    } else {
      this.props.submitForm();
      this.props.startSubmitForm();
    }
  };

  renderForm() {
    const {
      organiser,
      holidayBreaks,
      priceCategories,
      contacts,
      paymentOptions,
      userIsAdmin,
    } = this.props;
    const { organiserPublished } = this.state;
    const organiserData = _.omit(organiser, ['locations']);

    const languages = _.get(organiserData, 'languages');
    const title = _.get(organiserData, 'title');

    let initialLanguages = ['en'];
    if (!_.isEmpty(languages)) {
      initialLanguages = languages;
    } else if (_.keys(title).length > 0) {
      initialLanguages = _.keys(title);
    }

    const formInitialValues = {
      ...defaultFormValues,
      ...organiserData,
      languages: initialLanguages,
      activeLang: _.first(initialLanguages),
    };

    const formBlocked = this.formBlocked();
    const published = _.isNil(organiserPublished)
      ? organiser.published
      : organiserPublished;

    return (
      <EditOrganiserForm
        formBlocked={formBlocked}
        organiser={organiser}
        published={published}
        holidayBreaks={holidayBreaks}
        priceCategories={priceCategories}
        contacts={contacts}
        paymentOptions={paymentOptions}
        initialValues={formInitialValues}
        onSubmit={this.handleSubmitForm}
        onSubmitSuccess={(action, d, form) => {
          const rawResp = _.get(action, ['payload', 'rawResponse'], {});
          return form.initialize({
            ...this.props.formValues,
            ...rawResp,
            tags: convertEntitiesToIds(rawResp.tags),
            images: convertEntitiesToIds(rawResp.images),
            url: convertEntitiesToIds(rawResp.url),
            videoUrls: convertEntitiesToIds(rawResp.videoUrls),
            contacts: convertEntitiesToIds(rawResp.contacts),
            holidayBreaks: convertEntitiesToIds(rawResp.holidayBreaks),
            paymentOptions: convertEntitiesToIds(rawResp.paymentOptions),
            priceCategories: convertEntitiesToIds(rawResp.priceCategories),
            // activeLang,
          });
        }}
        onSubmitFail={this.handleSubmitFail}
        onPublish={this.handlePublish}
        onUnpublish={this.handleUnpublish}
        onWithdrawFromReview={this.handleWithdrawFromReview}
        onSendToReview={this.handleSendToReview}
        onApproveAndPublish={this.handleApproveAndPublish}
        onDisapprove={this.handleDisapprove}
        showWarningDialog={this.showWarningDialog}
        onAliasStatusChange={this.handleAliasStatusChange}
        userIsAdmin={userIsAdmin}
      />
    );
  }

  render() {
    const { organiser, intl: { formatMessage } } = this.props;
    const isLoading =
      this.getOrganiserId() && (!organiser || !_.has(organiser, 'alias'));

    return (
      <Grid maxWidth={752}>
        <Helmet title={formatMessage(messages.metaTitle)} />

        {isLoading ? <ComponentLoading fullPage /> : this.renderForm()}
      </Grid>
    );
  }
}

EditOrganiserProfile.propTypes = propTypes;
EditOrganiserProfile.defaultProps = defaultProps;

const organisersSelector = makeSelectOrganisers();
const selectActiveOrganiserId = makeSelectActiveOrganiserId();
const selectHolidayBreaks = makeSelectHolidayBreaks();
const selectPaymentOptions = makeSelectPaymentOptions();
const selectPriceCategories = makeSelectPriceCategories();
const selectContacts = makeSelectContacts();
const selectSubmitErrors = state => getFormSubmitErrors('editOrganiser')(state);
const selectUserIsAdmin = makeSelectUserIsAdmin();

function mapStateToProps(state, props) {
  const { organiserId } = props;
  const organisers = organisersSelector(state);
  return {
    userIsAdmin: selectUserIsAdmin(state),
    organiser: _.get(organisers, organiserId),
    activeOrganiserId: selectActiveOrganiserId(state),
    holidayBreaks: _.toArray(selectHolidayBreaks(state)),
    priceCategories: _.toArray(selectPriceCategories(state)),
    contacts: _.toArray(selectContacts(state)),
    paymentOptions: _.toArray(selectPaymentOptions(state)),
    formValues: getFormValues('editOrganiser')(state),
    submitErrors: selectSubmitErrors(state),
  };
}

function mapDispatchToProps(dispatch) {
  return {
    fetch(id) {
      return dispatch(organiserActions.loadById(id));
    },
    changeActiveOrganiserId(id) {
      return dispatch(changeActiveOrganiserId(id));
    },
    initializeForm(values) {
      return dispatch(initialize('editOrganiser', values));
    },
    updateOrganiser(id, data) {
      return dispatch(organiserActions.update(id, data));
    },
    onPublish(id) {
      return dispatch(organiserActions.publish(id));
    },
    onUnpublish(id) {
      return dispatch(organiserActions.unpublish(id));
    },
    onWithdrawFromReview(id) {
      return dispatch(organiserActions.withdrawReview(id));
    },
    onSendToReview(id) {
      return dispatch(organiserActions.toReview(id));
    },
    onApproveAndPublish(id) {
      return dispatch(organiserActions.approveAndPublish(id));
    },
    onDisapprove(id) {
      return dispatch(organiserActions.disapprove(id));
    },
    showWarningDialog(props) {
      return dispatch(
        actions.showModal({
          ...props,
          smallPaddings: true,
          size: 'large',
          title: <FormattedMessage {...notificationTitles.warning} />,
        }),
      );
    },
    startSubmitForm() {
      return dispatch(startSubmit('editOrganiser'));
    },
    stopSubmitForm(errors = {}) {
      return dispatch(stopSubmit('editOrganiser', errors));
    },
    submitForm: () => dispatch(submit('editOrganiser')),
    resetForm() {
      return dispatch(reset('editOrganiser'));
    },
  };
}

export default compose(
  connect(mapStateToProps, mapDispatchToProps),
  injectIntl,
)(EditOrganiserProfile);
