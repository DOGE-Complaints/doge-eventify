/**
 * AddEventFormContainer
 */

/* eslint-disable react/prop-types */

import React from 'react';
import PropTypes from 'prop-types';
import moment from 'moment';
import {
  SubmissionError,
  isDirty,
  isPristine,
  submit,
  destroy,
  reset,
  initialize,
  startSubmit,
  stopSubmit,
  setSubmitFailed,
  getFormValues,
  untouch,
  clearSubmitErrors,
} from 'redux-form';
import { injectIntl, FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector, createSelector } from 'reselect';
import uuid from 'uuid';
import _ from 'lodash';
import { addNotification } from 'core/notifications';
import ReactTooltip from 'react-tooltip';
import { Element as ReactScrollElement, animateScroll } from 'react-scroll';

import { push as pushLocation } from 'core/router';
import logger from 'core/logger';
import FormattedText from 'components/FormattedText';
import Button from 'components/Button';
import DeleteEventDialog from 'components/DeleteEventDialog';
import PreviewDialog from 'containers/PreviewDialog';
import FormError from 'components/FormError';
import Heading from 'components/Heading';
import Collapse from 'components/Collapse';
import { Row, Col } from 'components/Grid';
import OrganiserSelect from 'containers/OrganiserSelect';
import { actions } from 'containers/ModalProvider';
import AnchorMenu from 'components/AnchorMenu';
import LinkToManual from 'components/LinkToManual';
import { makeSelectLocale } from 'services/intl';
import { changeLangs } from 'containers/ContentEditLangs/actions';
import { makeSelectLangs } from 'containers/ContentEditLangs/selectors';
import {
  EventSchedulingTypeEnum,
  ReviewStatusEnum,
  UrlTypesEnum,
} from 'core/evt-enums';
import {
  eventActions,
  changeActiveOrganiserId,
  urlActions,
} from 'services/api/actions';
import {
  makeSelectActiveOrganiserId,
  makeSelectUserOrganisers,
  makeSelectUserIsAdmin,
  makeSelectMedia,
  makeSelectUrls,
} from 'services/api/selectors';
import {
  DATA_CREATE_SUCCESS,
  DATA_DELETE_SUCCESS,
} from 'services/api/constants';
import nullingRemovedObjKeys from 'utils/nullingRemovedObjKeys';
import * as commonMessages from 'commonMessages';
import btnMessages from 'components/AddEventStickyButtons/messages';
import Form from './Form';
import * as FormSections from './FormSections';
import { SendToReviewDialog } from './components';
import messages from './messages';
import {
  makeSelectAddEventDefaultDuration,
  makeSelectAddEventDefaultEndTime,
  makeSelectAddEventShowEventLanguagesSelect,
} from './selectors';
import { changeDefaultDuration } from './actions';
import validate, { draftValidation } from './validation';
import mapEventDataToForm from './mapEventDataToForm';
import { FORM_NAME } from './constants';

import './styles.scss';

class AddEventFormContainer extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      formChanged: false,
    };

    this.immediatelyToReview = false;

    this.renderWhatSectionManualLink = this.renderSectionManualLink.bind(
      this,
      'what',
    );
    this.renderForWhomSectionManualLink = this.renderSectionManualLink.bind(
      this,
      'forWhom',
    );
    this.renderWhenSectionManualLink = this.renderSectionManualLink.bind(
      this,
      'when',
    );
    this.renderWhereSectionManualLink = this.renderSectionManualLink.bind(
      this,
      'where',
    );
    this.renderHowSectionManualLink = this.renderSectionManualLink.bind(
      this,
      'how',
    );
  }

  componentDidMount() {
    const { showPreview, eventData, showPreviewDialog } = this.props;

    if (showPreview) showPreviewDialog(eventData.id);
  }

  componentWillUnmount() {
    this.immediatelyToReview = false;
  }

  createInstances(values) {
    const duration = this.props.defaultDuration;
    const firstPriceGroup = _.first(values.priceGroups);
    const priceGroupId = _.get(firstPriceGroup, 'id', null);
    const priceGroup = _.pick(firstPriceGroup, ['id', 'uuid']);
    const locations = _.get(values, 'locations', []);
    const multipleLocations = locations.length > 1;
    const isSpecificDatesInRegular = _.get(
      values,
      'showSpecificDatesInRegular',
      false,
    );

    const schedulingType = EventSchedulingTypeEnum.of(values.schedulingType);

    if (!schedulingType) return [];

    const isSpecificDates =
      schedulingType === EventSchedulingTypeEnum.SPECIFIC_DATES;
    const isRegular = schedulingType === EventSchedulingTypeEnum.REGULAR;
    const isExhibition = schedulingType === EventSchedulingTypeEnum.EXHIBITION;
    let datesArr = [];
    if (isSpecificDates) {
      datesArr = _.get(values, 'specificDates', []).map(date => ({
        date,
        timeRules: _.get(values, ['sessions', date, 'rules']),
      }));
    } else if (isRegular) {
      const regularDatesArr = _.get(values, 'regularWeekDays', []);
      if (
        isSpecificDatesInRegular &&
        !_.isEmpty(values.specificDatesInRegular)
      ) {
        const specificDatesArr = _.get(
          values,
          'specificDatesInRegular',
          [],
        ).map(date => ({
          date,
          timeRules: _.get(values, ['sessions', date, 'rules']),
        }));
        datesArr = [...regularDatesArr, ...specificDatesArr];
      } else {
        datesArr = regularDatesArr;
      }
    } else if (isExhibition) {
      datesArr = _.get(values, 'exhibitionWeekDays', []);
    }

    let result = [];
    if (multipleLocations) {
      result = _.flatMap(locations, loc =>
        loc.dateTimeRules.map(rule => {
          const location = loc.id ? { id: loc.id } : { ...loc, uuid: loc.uuid };
          const instance = {
            location,
            startsAt: `${rule.startTime}:00`,
            duration,
          };

          if (priceGroupId) {
            instance.priceGroupId = priceGroupId;
          } else if (priceGroup.id || priceGroup.uuid) {
            instance.priceGroup = priceGroup;
          } else {
            instance.priceGroupId = null;
          }

          if (isSpecificDates) {
            return {
              ...instance,
              date: moment(rule.date).format('YYYY-MM-DD'),
            };
          }
          if (isRegular) {
            if (_.isObject(rule)) {
              if (rule.date) {
                return isSpecificDatesInRegular
                  ? {
                      ...instance,
                      date: moment(rule.date).format('YYYY-MM-DD'),
                    }
                  : null;
              } else {
                return {
                  ...instance,
                  weekNumber: rule.weekNumber,
                  weekDay: rule.weekDay,
                };
              }
            }
          }
          if (isExhibition) {
            const parsedStartTime = moment(rule.startTime, 'HH:mm');
            const parsedEndTime = moment(rule.endTime, 'HH:mm');
            if (parsedStartTime.hour() >= 12 && parsedEndTime.hour() <= 12) {
              parsedEndTime.add(1, 'days');
            }
            const diffInMs = parsedEndTime.diff(parsedStartTime);
            const dur = diffInMs / 1000 / 60;
            return {
              ...instance,
              weekDay: rule.weekDay,
              duration: dur,
            };
          }
        }),
      );
    } else {
      let location = null;
      if (locations.length > 0) {
        const firstLoc = _.first(locations);
        location = _.has(firstLoc, 'id')
          ? { id: firstLoc.id }
          : { uuid: firstLoc.uuid };
      }
      result = _.flatMap(datesArr, dateObj => {
        let instance = {};
        if (isSpecificDates) {
          instance = {
            date: moment(dateObj.date).format('YYYY-MM-DD'),
            duration,
          };
        } else if (isRegular) {
          if (dateObj.date) {
            instance = {
              date: moment(dateObj.date).format('YYYY-MM-DD'),
            };
          } else {
            instance = {
              weekNumber: dateObj.weekNumber,
              weekDay: dateObj.weekDay,
              duration,
            };
          }
        } else if (isExhibition) {
          instance = {
            weekDay: dateObj.weekDay,
          };
        }
        if (priceGroupId) {
          instance.priceGroupId = priceGroupId;
        } else if (priceGroup.id || priceGroup.uuid) {
          instance.priceGroup = priceGroup;
        } else {
          instance.priceGroupId = null;
        }
        return dateObj.timeRules.map(rule => {
          let dur = duration;
          if (isExhibition) {
            const parsedStartTime = moment(rule.startTime, 'HH:mm');
            const parsedEndTime = moment(rule.endTime, 'HH:mm');
            if (parsedStartTime.hour() >= 12 && parsedEndTime.hour() <= 12) {
              parsedEndTime.add(1, 'days');
            }
            const diffInMs = parsedEndTime.diff(parsedStartTime);
            dur = diffInMs / 1000 / 60;
          }
          return {
            ...instance,
            location,
            startsAt: `${rule.startTime}:00`,
            duration: dur,
          };
        });
      });
    }
    result = _.filter(result, o => !_.isNull(o));

    if (this.props.eventData) {
      const { eventData } = this.props;
      result = result.map(inst => {
        const instanceFromState = eventData.instances.find(instFromProps => {
          if (inst.date) {
            return _.every([
              instFromProps.duration === inst.duration,
              instFromProps.startsAt === inst.startsAt,
              instFromProps.date === inst.date,
              instFromProps.locationId === _.get(inst, 'location.id'),
            ]);
          }
          return _.every([
            instFromProps.duration === inst.duration,
            instFromProps.startsAt === inst.startsAt,
            instFromProps.weekDay === inst.weekDay,
            instFromProps.weekNumber === inst.weekNumber,
            instFromProps.locationId === _.get(inst, 'location.id'),
          ]);
        });
        if (instanceFromState) {
          return {
            id: instanceFromState.id,
            ...inst,
          };
        }
        return inst;
      });
    }

    if (_.isEmpty(result) && !_.isEmpty(locations)) {
      result = _.map(locations, loc => ({
        location: _.has(loc, 'id') ? { id: loc.id } : { uuid: loc.uuid },
      }));
    }

    return result;
  }

  validateBeforeSubmit = values => {
    const { showEventLanguagesSelect, media, contentEditLangs } = this.props;
    return validate({
      ...values,
      contentEditLangs,
      showEventLanguagesSelect,
      allMedia: media,
    });
  };

  validateBeforeSubmitDraft = values => draftValidation(values);

  makeRequestData = values => {
    const {
      eventData,
      contentEditLangs,
      showEventLanguagesSelect,
    } = this.props;
    // title and description preprocessing
    let title = values.title;
    let description = values.description;
    if (eventData) {
      const oldTitle = _.get(eventData, 'title');
      const oldDescription = _.get(eventData, 'description');
      title = nullingRemovedObjKeys(_.pick(title, contentEditLangs), oldTitle);
      description = nullingRemovedObjKeys(
        _.pick(description, contentEditLangs),
        oldDescription,
      );
    }

    // other preparing
    const isFreeEvent = values.isFreeEvent;
    let priceGroups = null;
    if (!isFreeEvent && values.priceGroups) {
      const priceGroup = { prices: values.priceGroups };

      if (_.has(values.priceGroups, '0.priceGroupId')) {
        priceGroup.id = _.get(values.priceGroups, '0.priceGroupId');
      } else {
        priceGroup.uuid = uuid();
      }

      priceGroups = [priceGroup];
    }

    let dateFrom = null;
    let dateTo = null;
    if (
      _.has(values, ['dateRange', 'from']) &&
      !_.isNil(values.dateRange.from)
    ) {
      const dateFromMoment = moment(values.dateRange.from);
      dateFrom = dateFromMoment.isValid()
        ? dateFromMoment.format('YYYY-MM-DD')
        : null;
    }
    if (_.has(values, ['dateRange', 'to']) && !_.isNil(values.dateRange.to)) {
      const dateToMoment = moment(values.dateRange.to);
      dateTo = dateToMoment.isValid()
        ? dateToMoment.format('YYYY-MM-DD')
        : null;
    }
    let locations;
    if (values.locations && values.locations.length) {
      const multipleLocations = values.locations.length > 1;
      locations = values.locations.map(
        loc =>
          multipleLocations
            ? loc
            : { ...loc, paymentOptions: values.paymentOptions },
      );
      locations = locations.map(loc => ({
        ...loc,
        address: loc.addressId,
        addressId: undefined,
        paymentOptions: _.isArray(loc.paymentOptions)
          ? _.map(loc.paymentOptions, o => (_.isObject(o) ? _.get(o, 'id') : o))
          : null,
      }));
    }
    const formatId = _.toNumber(values.formatId);

    const data = _.omit(
      {
        ...values,
        formatId,
        locations,
        contacts: values.contacts || [],
        urls: values.urls ? values.urls.map(urlId => ({ id: urlId })) : [],
        priceGroups,
      },
      ['instances', 'status', 'published', 'format'],
    );
    const instances = this.createInstances(data);
    if (data.media && data.media.length) {
      data.media = data.media.map(m => ({ id: m.id }));
    }
    if (data.media && data.media.length === 1 && !data.coverMediaId) {
      data.coverMediaId = data.media[0].id;
    }

    const isSpecificDates =
      EventSchedulingTypeEnum.of(data.schedulingType) ===
      EventSchedulingTypeEnum.SPECIFIC_DATES;

    return {
      ...data,
      title,
      description,
      dateFrom,
      dateTo,
      instances,
      languages: showEventLanguagesSelect ? data.languages : null,
      ageFrom: _.size(data.ageFrom) === 0 ? null : data.ageFrom,
      ageTo: _.size(data.ageTo) === 0 ? null : data.ageTo,
      isFreeEvent: data.isFreeEvent || false,
      tags: _.map(
        _.get(data, 'tags', []),
        tag =>
          _.isObject(tag)
            ? _.pick({ ...tag, ..._.get(tag, 'data', {}) }, ['id', 'title'])
            : tag,
      ),
      holidayBreaks: isSpecificDates ? [] : data.holidayBreaks,
    };
  };

  handleSignupUrlActions = signupUrlFieldValue => {
    const { externalSignupUrl, createUrl, updateUrl, deleteUrl } = this.props;

    if (!externalSignupUrl && signupUrlFieldValue) {
      return createUrl({
        value: signupUrlFieldValue,
      });
    } else if (
      externalSignupUrl &&
      !_.isEmpty(signupUrlFieldValue) &&
      signupUrlFieldValue !== externalSignupUrl.value
    ) {
      return updateUrl(externalSignupUrl.id, { url: signupUrlFieldValue });
    } else if (externalSignupUrl && _.isEmpty(signupUrlFieldValue)) {
      return deleteUrl(externalSignupUrl.id);
    } else {
      return Promise.resolve(null);
    }
  };

  handleSubmit = () => {
    const values = this.props.formValues;
    const eventPublished = _.get(this.props, 'eventData.published', false);

    // if send to review or event published - validate all event data
    // else validate only title
    const validationError =
      this.immediatelyToReview || eventPublished
        ? this.validateBeforeSubmit(values)
        : this.validateBeforeSubmitDraft(values);

    if (validationError && Object.keys(validationError).length) {
      return Promise.reject(new SubmissionError(validationError));
    }

    return this.handleSignupUrlActions(values.signupUrl).then(resp => {
      let urls = values.urls;
      if (resp) {
        const { type, payload } = resp;
        if (type === DATA_CREATE_SUCCESS) {
          const { rawResponse } = payload;
          urls = _.uniq([...urls, rawResponse.id]);
        } else if (type === DATA_DELETE_SUCCESS) {
          urls = _.without(values.urls, payload);
        }
      }

      const reqData = this.makeRequestData({ ...values, urls });
      const { eventId } = this.props;

      if (eventId) {
        if (this.immediatelyToReview) {
          return this.props.updateAndSendToReview(eventId, reqData);
        }
        return this.props.updateEvent(eventId, reqData);
      }

      if (this.immediatelyToReview) {
        return this.props.createAndSendToReview(reqData);
      }
      return this.props.createAndRedirectToEdit(reqData);
    });
  };

  showNotifyAfterSave = () => {
    _.defer(() => {
      this.props.notify({
        status: 'success',
        message: (
          <FormattedMessage
            {...commonMessages.notifications.savedSuccessfully}
          />
        ),
        dismissible: true,
        dismissAfter: 6000,
      });
    });
  };

  handleSubmitSuccess = ({ payload }) => {
    if (this.immediatelyToReview) {
      const orgId = _.get(payload, ['rawResponse', 'organiserId']);
      this.showNotifyAfterSave();
      this.showAfterSendToReviewDialog(orgId);
    } else {
      this.showNotifyAfterSave();
    }
    this.immediatelyToReview = false;

    const eventData = _.get(payload, [
      'entities',
      'events',
      _.get(payload, 'result'),
    ]);
    const formData = mapEventDataToForm({
      event: eventData,
      intl: this.props.intl,
      eventUrls: this.props.eventUrls,
    });
    const exhibitionDefaultTime = _.get(
      this.props,
      ['formValues', 'exhibitionDefaultTime'],
      {},
    );
    const signupUrl = this.props.externalSignupUrl
      ? this.props.externalSignupUrl.value
      : '';
    this.props.initializeForm({
      ...formData,
      exhibitionDefaultTime,
      signupUrl,
    });
  };

  showAfterSendToReviewDialog = organiserId => {
    const { showDialog } = this.props;
    const handleDialogHide = () => {
      if (organiserId) {
        this.props.pushLocation(`/my-events/${organiserId}`);
      }
    };

    _.defer(() => {
      showDialog({
        size: 'small',
        onHide: handleDialogHide,
        children: ({ hideModal }) => (
          <div>
            <div style={{ marginTop: 6 }}>
              <FormattedHTMLMessage
                {...messages.eventSentToReviewNotification}
              />
            </div>
            <Row end="xs" style={{ marginTop: 18 }}>
              <Col xs={0} style={{ marginLeft: 'auto', marginRight: 'auto' }}>
                <Button type="success" onClick={hideModal}>
                  <FormattedMessage {...messages.ok} />
                </Button>
              </Col>
            </Row>
          </div>
        ),
      });
    });
  };

  scrollToFieldWithError = () => {
    const firstValidationMessageEl = document.querySelector(
      '[data-validation-error]',
    );
    if (firstValidationMessageEl) {
      const formControlEl = firstValidationMessageEl.closest(
        '[data-form-control]',
      );
      if (formControlEl) {
        const rect = formControlEl.getBoundingClientRect();
        animateScroll.scrollTo(rect.top + window.pageYOffset - 64, {
          duration: 500,
          delay: 0,
          smooth: 'easeInOutQuad',
        });
      }
    }
  };

  scrollToElement = selector => {
    const element = document.querySelector(selector);
    if (element) {
      const formControlEl = element.closest('[data-form-control]');
      if (formControlEl) {
        const rect = formControlEl.getBoundingClientRect();
        animateScroll.scrollTo(rect.top + window.pageYOffset - 64, {
          duration: 500,
          delay: 0,
          smooth: 'easeInOutQuad',
        });
      }
    }
  };

  handleSubmitFail = (errors, dispatch, submitError) => {
    logger.error('Submit fail (errors): ', errors);
    logger.error('Submit fail (submitError): ', errors);

    let notificationMessage =
      commonMessages.validationMessages.submitValidationFailed;

    if (!this.immediatelyToReview) {
      if (
        _.has(errors, 'locations') &&
        _.isArray(errors.locations) &&
        _.size(errors.locations)
      ) {
        notificationMessage = messages.multipleLocationsSessionsValidationError;
      }
    }

    this.immediatelyToReview = false;

    this.props.notify({
      title: <FormattedMessage {...commonMessages.notificationTitles.error} />,
      message: <FormattedHTMLMessage {...notificationMessage} />,
      status: 'error',
      dismissible: true,
      dismissAfter: 5000,
    });

    this.scrollToFieldWithError(errors);

    if (process.NODE_ENV === 'development') {
      console.log(errors, submitError); // eslint-disable-line no-console
    }
  };

  sendToReview = () => {
    const { submitForm, formValues, showSendToReviewDialog } = this.props;
    const eventPublished = _.get(this.props, 'eventData.published', false);
    this.immediatelyToReview = true;

    // if send to review or event published - validate all event data
    // else validate only title
    const validationError = eventPublished
      ? this.validateBeforeSubmit(formValues)
      : this.validateBeforeSubmitDraft(formValues);

    if (validationError && Object.keys(validationError).length) {
      submitForm();
    } else {
      showSendToReviewDialog(submitForm, () =>
        this.scrollToElement('textarea[name^="description"]'),
      );
    }
  };

  publish = () => {
    const { eventId, updateAndPublish, formValues } = this.props;
    this.props.startSubmit();

    const validationError = this.validateBeforeSubmit(formValues, this.props);
    if (validationError && Object.keys(validationError).length > 0) {
      this.props.stopSubmit(validationError);
      return validationError;
    }

    const reqData = this.makeRequestData(formValues);
    if (eventId) {
      return updateAndPublish(eventId, reqData).then(resp => {
        this.handleStatusChange(resp);
        return resp;
      });
    }
  };

  unpublish = () => {
    const {
      eventId,
      eventData,
      onUnpublish,
      onUnpublishAndDisapprove,
    } = this.props;
    const status = eventData.status || 'NULL';
    const method =
      ReviewStatusEnum.of(status) === ReviewStatusEnum.APPROVED
        ? onUnpublishAndDisapprove
        : onUnpublish;

    if (eventId) {
      this.props.startSubmit();
      return method(eventId).then(resp => {
        this.handleStatusChange(resp);
        return resp;
      });
    }
  };

  withdrawFromReview = () => {
    const { eventId, onWithdrawFromReview } = this.props;
    if (eventId) {
      this.props.startSubmit();
      return onWithdrawFromReview(eventId).then(resp => {
        this.handleStatusChange(resp);
        return resp;
      });
    }
  };

  approve = () => {
    const { eventId, onApprove, startSubmit, stopSubmit } = this.props;
    if (eventId) {
      startSubmit();
      return onApprove(eventId).then(resp => {
        this.handleStatusChange(resp);
        stopSubmit();
        return resp;
      });
    }
  };

  createAndPublish = () => {
    const {
      createAndPublish,
      formValues,
      startSubmit,
      stopSubmit,
      setSubmitFailed,
    } = this.props;

    startSubmit();

    const validationError = this.validateBeforeSubmit(formValues, this.props);
    if (validationError && Object.keys(validationError).length > 0) {
      stopSubmit(validationError);
      setSubmitFailed(Object.keys(validationError));
      _.defer(() => {
        this.handleSubmitFail(validationError, null, validationError);
      });

      return validationError;
    }

    const reqData = this.makeRequestData(formValues);
    return createAndPublish(reqData).then(resp => {
      this.handleStatusChange(resp);
      return resp;
    });
  };

  disapprove = (ignoreResponse = false) => {
    const { eventId, onDisapprove, startSubmit, stopSubmit } = this.props;
    if (eventId) {
      startSubmit();
      return onDisapprove(eventId).then(resp => {
        if (!ignoreResponse) {
          this.handleStatusChange(resp);
        }
        stopSubmit();
        return resp;
      });
    }
  };

  preview = () => {
    const {
      eventId,
      formValues,
      startSubmit,
      stopSubmit,
      setSubmitFailed,
      showPreviewDialog,
    } = this.props;

    startSubmit();

    const validationError = this.validateBeforeSubmitDraft(formValues);
    if (validationError && Object.keys(validationError).length > 0) {
      stopSubmit(validationError);
      setSubmitFailed(Object.keys(validationError));
      _.defer(() => {
        this.handleSubmitFail(validationError, null, validationError);
      });

      return validationError;
    }

    return this.handleSignupUrlActions(formValues.signupUrl).then(resp => {
      let urls = formValues.urls;
      if (resp) {
        const { type, payload } = resp;
        if (type === DATA_CREATE_SUCCESS) {
          const { rawResponse } = payload;
          urls = _.uniq([...urls, rawResponse.id]);
        } else if (type === DATA_DELETE_SUCCESS) {
          urls = _.without(formValues.urls, payload);
        }
      }

      const reqData = this.makeRequestData({ ...formValues, urls });

      if (eventId) {
        return this.props.updateEvent(eventId, reqData).then(resp => {
          this.handleStatusChange(resp);

          const eventFromResp = _.get(resp, 'payload.rawResponse.id', null);
          showPreviewDialog(eventFromResp);
        });
      } else {
        return this.props.createAndRedirectToEdit(reqData, true).then(resp => {
          this.handleStatusChange(resp);
        });
      }
    });
  };

  handleStatusChange = resp => {
    this.props.stopSubmit();
    if (resp.error) {
      return Promise.reject(resp.payload);
    }
    if (this.immediatelyToReview) {
      this.showAfterSendToReviewDialog();
    }
    this.immediatelyToReview = false;

    const eventData = _.get(resp.payload, [
      'entities',
      'events',
      resp.payload.result,
    ]);
    const formData = mapEventDataToForm({
      event: eventData,
      intl: this.props.intl,
      eventUrls: this.props.eventUrls,
    });
    this.props.initializeForm(formData);

    return resp;
  };

  handleAnyTouched = () => {
    this.setState({
      anyTouched: true,
    });
  };

  handleFormChange = newValues => {
    const { initialValues } = this.props;
    const values = _.omit(newValues, ['published', 'status']);
    const changed = _.some(
      values,
      (val, key) => !_.isEqual(val, initialValues[key]),
    );
    if (changed) {
      this.setState({
        formChanged: true,
      });
    }
  };

  onDeleteEventClick = e => {
    e.preventDefault();
    const organiserId = this.props.eventData.organiser.id;
    const redirectUrl = `/my-events/${organiserId}`;

    this.props.showDeleteEventDialog(this.props.eventData, () => {
      this.props.pushLocation(redirectUrl);
    });
  };

  checkFormValuesNeedReview = () => {
    const { formValues, initialValues } = this.props;
    const testFields = ['title', 'description', 'media', 'tags'];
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
                    this.sendToReview();
                  }}
                  wide
                >
                  <FormattedMessage
                    {...commonMessages.actionsMessages.saveAndReview}
                  />
                </Button>
              </Col>
              <Col xs={4}>
                <Button
                  type="success"
                  onClick={() => {
                    hideModal();
                    this.disapprove(true).then(() => {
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
                  <FormattedMessage
                    {...commonMessages.actionsMessages.cancelChanges}
                  />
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
      this.props.startSubmit();
    }
  };

  isFormBlocked = () => {
    const { eventId, userIsAdmin, eventData } = this.props;
    let formBlocked = false;

    if (eventId && eventData) {
      const { status } = eventData;
      const statusEnum = status
        ? ReviewStatusEnum.of(status)
        : ReviewStatusEnum.NULL;

      formBlocked =
        !userIsAdmin &&
        _.some([
          statusEnum === ReviewStatusEnum.IN_REVIEW,
          statusEnum === ReviewStatusEnum.APPROVED,
        ]);
    }

    return formBlocked || !this.props.activeOrganiserId;
  };

  renderSectionHeading(title) {
    const translateMessageKey = `${title}Title`;

    return (
      <Heading
        level={2}
        color="purple"
        weight="regular"
        styleName="section-heading"
        uppercase
      >
        <FormattedMessage {...messages[translateMessageKey]} />
      </Heading>
    );
  }

  renderSectionManualLink(title) {
    const linkMessageKey = `${title}SectionLinkToManual`;

    return <LinkToManual messageWithUrl={messages[linkMessageKey]} />;
  }

  renderDeleteEventControls() {
    const { eventId } = this.props;

    return eventId ? (
      <div style={{ marginTop: 8 }}>
        <Row middle="xs">
          <Col xs={0}>
            <Button
              type="warning"
              theme="outline"
              onClick={this.onDeleteEventClick}
            >
              <FormattedMessage
                {...commonMessages.actionsMessages.deleteEvent}
              />
            </Button>
          </Col>
          <Col xs={0}>
            <FormattedText color="red">
              <FormattedMessage {...commonMessages.warnings.deleteEvent} />
            </FormattedText>
          </Col>
        </Row>
      </div>
    ) : null;
  }

  renderOrganiserSelect = () => {
    const { eventData, eventId } = this.props;
    const organiser = _.get(eventData, 'organiser');
    const orgSelectBlocked = this.state.formChanged || !_.isNil(eventId);

    return (
      <OrganiserSelect organiser={organiser} disabled={orgSelectBlocked} />
    );
  };

  render() {
    const {
      userOrganisersCount,
      activeOrganiserId,
      contentEditLangs,
      initialValues,
      userIsAdmin,
      eventData,
      eventId,
    } = this.props;
    const eventPublished = _.get(eventData, 'published', false);
    const eventStatus = _.get(eventData, 'status') || 'NULL';
    const formBlocked = this.isFormBlocked();
    const sections = [
      {
        name: 'what',
        titleIntl: messages.whatTitle,
      },
      {
        name: 'forWhom',
        titleIntl: messages.forWhomTitle,
      },
      {
        name: 'when',
        titleIntl: messages.whenTitle,
      },
      {
        name: 'where',
        titleIntl: messages.whereTitle,
      },
      {
        name: 'how',
        titleIntl: messages.howTitle,
      },
    ];

    return (
      <Form
        onSubmit={this.handleSubmit}
        onSubmitSuccess={this.handleSubmitSuccess}
        onSubmitFail={this.handleSubmitFail}
        initialValues={initialValues}
        onChange={this.handleFormChange}
        onAnyTouched={this.handleAnyTouched}
        onSendToReview={this.sendToReview}
        onPublish={this.publish}
        onUnpublish={this.unpublish}
        onWithdrawFromReview={this.withdrawFromReview}
        onApprove={this.approve}
        onCreateAndPublish={this.createAndPublish}
        onDisapprove={this.disapprove}
        onPreview={this.preview}
        showWarningDialog={this.showWarningDialog}
        checkFormValuesNeedReview={this.checkFormValuesNeedReview}
        userIsAdmin={userIsAdmin}
        contentLangs={contentEditLangs}
        isNewEvent={!eventId}
      >
        <AnchorMenu
          container={this}
          sections={sections}
          wrapperMargin="-13px 0 18px"
        />

        {!userOrganisersCount && (
          <FormError>
            <FormattedMessage {...messages.noOrganisersPrompt} />
          </FormError>
        )}
        {Boolean(userOrganisersCount && !activeOrganiserId) && (
          <FormError>
            <FormattedMessage {...messages.noSelectedOrganiserPrompt} />
          </FormError>
        )}

        {this.renderOrganiserSelect()}

        <ReactScrollElement name="what">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading('what')}
            renderWithHeader={this.renderWhatSectionManualLink}
            hasNestedCollapse
            defaultIsOpened
            onRest={() => {
              ReactTooltip.rebuild();
            }}
          >
            <FormSections.What
              blocked={formBlocked}
              eventPublished={eventPublished}
              eventStatus={eventStatus}
              onWithdrawFromReview={this.withdrawFromReview}
            />
            <div style={{ paddingBottom: 20 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="forWhom">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading('forWhom')}
            renderWithHeader={this.renderForWhomSectionManualLink}
            defaultIsOpened
            hasNestedCollapse
          >
            <FormSections.ForWhom blocked={!activeOrganiserId} />
            <div style={{ paddingBottom: 20 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="when">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading('when')}
            renderWithHeader={this.renderWhenSectionManualLink}
            defaultIsOpened
            hasNestedCollapse
          >
            <FormSections.When blocked={!activeOrganiserId} />
            <div style={{ paddingBottom: 20 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="where">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading('where')}
            renderWithHeader={this.renderWhereSectionManualLink}
            defaultIsOpened
            hasNestedCollapse
          >
            <FormSections.Where blocked={!activeOrganiserId} />
            <div style={{ paddingBottom: 20 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="how">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading('how')}
            renderWithHeader={this.renderHowSectionManualLink}
            defaultIsOpened
            hasNestedCollapse
          >
            <FormSections.How blocked={!activeOrganiserId} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        {this.renderDeleteEventControls()}
      </Form>
    );
  }
}

AddEventFormContainer.propTypes = {
  locale: PropTypes.string.isRequired,
  createEvent: PropTypes.func.isRequired,
  showDeleteEventDialog: PropTypes.func.isRequired,
};

const selectUserOrganisersCount = createSelector(
  makeSelectUserOrganisers(),
  userOrganisers => _.size(userOrganisers),
);

const externalSignupUrlsSelector = createSelector(makeSelectUrls(), urls => {
  const externalSignupUrl = _.find(
    urls,
    ({ type }) => UrlTypesEnum.of(type) === UrlTypesEnum.EXTERNAL_SIGNUP,
  );

  return externalSignupUrl
    ? { id: externalSignupUrl.id, value: externalSignupUrl.url }
    : null;
});

const mapStateToProps = createStructuredSelector({
  userIsAdmin: makeSelectUserIsAdmin(),
  userOrganisersCount: selectUserOrganisersCount,
  locale: makeSelectLocale(),
  contentEditLangs: makeSelectLangs(),
  showEventLanguagesSelect: makeSelectAddEventShowEventLanguagesSelect(),
  defaultDuration: makeSelectAddEventDefaultDuration(),
  defaultEndTime: makeSelectAddEventDefaultEndTime(),
  activeOrganiserId: makeSelectActiveOrganiserId(),
  formValues: getFormValues(FORM_NAME),
  formIsDirty: isDirty(FORM_NAME),
  formIsPristine: isPristine(FORM_NAME),
  media: makeSelectMedia(),
  externalSignupUrl: externalSignupUrlsSelector,
});

function mapDispatchToProps(dispatch) {
  return {
    pushLocation: to => dispatch(pushLocation(to)),
    notify: notification => dispatch(addNotification(notification)),
    createEvent: data =>
      dispatch(eventActions.create(data)).then(resp => {
        if (resp.error) {
          return Promise.reject(
            new SubmissionError({
              error: _.get(resp, ['payload', 'name']),
              message: _.get(resp, ['payload', 'response', 'message']),
              debug: _.get(resp, ['payload', 'response', 'debug']),
              asyncError: true,
            }),
          );
        }
        return resp;
      }),
    updateEvent: (id, data) => dispatch(eventActions.update(id, data)),
    changeContentEditLangs: langs => dispatch(changeLangs(langs)),
    changeDefaultDuration: value => dispatch(changeDefaultDuration(value)),
    createAndRedirectToEdit: (data, showPreview = false) =>
      dispatch(eventActions.createAndRedirectToEdit(data, showPreview)),
    createAndSendToReview: data =>
      dispatch(eventActions.createAndSendToReview(data)),
    createAndPublish: data =>
      dispatch(eventActions.createAndPublishAndRedirectToEdit(data)),
    createSendToReviewAndRedirectToEdit: data =>
      dispatch(eventActions.createSendToReviewAndRedirectToEdit(data)),
    createSendToReviewAndRedirectUserEvents: data =>
      dispatch(eventActions.createSendToReviewAndRedirectUserEvents(data)),
    updateAndSendToReview: (id, data) =>
      dispatch(eventActions.updateAndSendToReview(id, data)),
    updateAndPublish: (id, data) =>
      dispatch(eventActions.updateAndPublish(id, data)),

    onApprove: id => dispatch(eventActions.approve(id)),
    onUnpublishAndDisapprove: id =>
      dispatch(eventActions.unpublishAndDisapprove(id)),
    onDisapprove: id => dispatch(eventActions.disapprove(id)),

    onSendToReview: (id, data) => dispatch(eventActions.toReview(id, data)),
    onPublish: id => dispatch(eventActions.publish(id)),
    onUnpublish: id => dispatch(eventActions.unpublish(id)),
    onWithdrawFromReview: id => dispatch(eventActions.withdrawReview(id)),
    showWarningDialog: props => {
      dispatch(
        actions.showModal({
          ...props,
          smallPaddings: true,
          size: 'large',
          title: (
            <FormattedMessage {...commonMessages.notificationTitles.warning} />
          ),
        }),
      );
    },
    showDialog: props => dispatch(actions.showModal(props)),
    showDeleteEventDialog: (event, onDelete) =>
      dispatch(
        actions.showModal({
          component: DeleteEventDialog,
          eventId: event.id,
          onDelete,
        }),
      ),
    showPreviewDialog: eventId =>
      dispatch(
        actions.showModal({
          component: PreviewDialog,
          eventId,
        }),
      ),
    startSubmit: () => dispatch(startSubmit(FORM_NAME)),
    stopSubmit: errors => dispatch(stopSubmit(FORM_NAME, errors)),
    submitForm: () => dispatch(submit(FORM_NAME)),
    resetForm: () => dispatch(reset(FORM_NAME)),
    setSubmitFailed: fields => dispatch(setSubmitFailed(FORM_NAME, ...fields)),
    clearFormSubmitErrors: () => dispatch(clearSubmitErrors(FORM_NAME)),
    destroyForm: () => dispatch(destroy(FORM_NAME)),
    initializeForm: (data, keepDirty = false) =>
      dispatch(initialize(FORM_NAME, data, keepDirty)),
    untouchFields: (...args) => dispatch(untouch(FORM_NAME, ...args)),
    changeActiveOrganiserId: id => dispatch(changeActiveOrganiserId(id)),
    showSendToReviewDialog: (onProceed, onStayAtForm) =>
      dispatch(
        actions.showModal({
          component: SendToReviewDialog,
          onProceed,
          onStayAtForm,
        }),
      ),
    loadUrls: () => dispatch(urlActions.load()),
    createUrl: ({ value }) =>
      dispatch(
        urlActions.create({
          url: value,
          type: UrlTypesEnum.EXTERNAL_SIGNUP.name,
        }),
      ),
    updateUrl: (id, data) => dispatch(urlActions.update(id, data)),
    deleteUrl: id => dispatch(urlActions.delete(id)),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(
  injectIntl(AddEventFormContainer),
);
