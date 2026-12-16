/**
 * EditOrganiserForm
 */

import PropTypes from 'prop-types';

import React from 'react';
import { reduxForm, Field, Fields } from 'redux-form';
import {
  FormattedMessage,
  FormattedHTMLMessage,
  injectIntl,
  intlShape,
} from 'react-intl';
import { Element as ReactScrollElement } from 'react-scroll';
import _, { identity } from 'lodash';
import shortId from 'shortid';

import Link from 'containers/Link';
import { Row, Col } from 'components/Grid';
import Heading from 'components/Heading';
import EditOrganiserButtons from 'components/EditOrganiserButtons';
import Collapse from 'components/Collapse';
import Button from 'components/Button';
import OrganiserAliasChecker from 'containers/OrganiserAliasChecker';
import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import EntityList from 'components/EntityList';
import renderInputText from 'components/InputText/render';
import renderTextarea from 'components/Textarea/render';
import Textarea from 'components/Textarea';
import Icon from 'components/Icon';
import { TagsCheckboxTreeWithDialog } from 'containers/TagsCheckboxTree';
import EnumOptionsField from 'components/EnumOptionsField';
import renderFieldError from 'components/FieldError/render';
import FieldError from 'components/FieldError';
import FormControl from 'components/FormControl';
import AnchorMenu from 'components/AnchorMenu';
import { OrganiserActivityTypeEnum, ReviewStatusEnum } from 'core/evt-enums';
import { LanguagesSelectField } from 'components/LanguagesSelect';
import { UploadImagesField } from 'containers/UploadImagesContainer';
import UrlsInputsList from 'containers/UrlsInputsList';
import VideoUrlsInputsList from 'containers/VideoUrlsInputsList';
import Tooltip from 'components/Tooltip';
import Alert from 'components/Alert';
import { slug } from 'utils/validator';
import { actionsMessages, words, phrases } from 'commonMessages';
import BlockedIfPublishedAlert from 'components/BlockedIfPublishedAlert';
import cardTooltipSvg from 'components/ImagesCrop/card-tooltip.svg';
import detailsTooltipSvg from 'components/ImagesCrop/details-tooltip.svg';
import messages from './messages';
import styles from './styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
  formBlocked: PropTypes.bool,
};

const defaultProps = {
  formBlocked: false,
};

const organiserCoverCropProps = {
  pageName: 'editOrganiser',
  cropVariants: [
    {
      name: 'card',
      aspectX: 16,
      aspectY: 9,
      tooltipSrc: cardTooltipSvg,
      tooltipWidth: 218,
      tooltipHeight: 131,
      captionIntl: messages.cardCoverCaption,
      previewStyle: {
        flex: 0.76,
      },
    },
    {
      name: 'details',
      aspectX: 21,
      aspectY: 9,
      tooltipSrc: detailsTooltipSvg,
      tooltipWidth: 218,
      tooltipHeight: 131,
      captionIntl: messages.detailsCoverCaption,
    },
  ],
};

const videoIcons = (
  <div style={{ margin: '0 8px 8px', fontSize: 0 }}>
    <Tooltip overlay="YouTube" size="small" type="dark">
      <span styleName="video-hosting-icon">
        <Icon name="youtube-circle" fontSize="24px" color="gray" />
      </span>
    </Tooltip>
    <Tooltip overlay="Vimeo" size="small" type="dark">
      <span styleName="video-hosting-icon">
        <Icon name="vimeo-circle" fontSize="24px" color="gray" />
      </span>
    </Tooltip>
  </div>
);

export class EditOrganiserForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {};

    this.formId = shortId.generate();
  }

  getActiveLanguage = ({ languages, activeLang }) => {
    const languagesArr = _.get(languages, ['input', 'value'], []);
    const activeLangValue = _.get(activeLang, ['input', 'value'], '');

    return languagesArr.includes(activeLangValue)
      ? activeLangValue
      : _.get(languagesArr, '0', '');
  };

  renderSectionHeading(titleIntl) {
    return (
      <Heading level={2} color="purple" weight="regular" uppercase>
        <FormattedMessage {...titleIntl} />
      </Heading>
    );
  }

  renderImagesAndCoverId = ({ coverMediaId }) => {
    const { formBlocked, published } = this.props;
    return (
      <Field
        name="images"
        component={UploadImagesField}
        coverId={coverMediaId.input.value}
        onSetCover={coverMediaId.input.onChange}
        readOnly={formBlocked || published}
        cropProps={organiserCoverCropProps}
      />
    );
  };

  renderLanguageSwitcher = fields => {
    const { languages: languagesField, activeLang: activeLangField } = fields;
    const languages = _.get(languagesField, ['input', 'value'], []);
    const activeLang = this.getActiveLanguage(fields);
    return (
      <SwitchLanguageBadge
        availableLangs={languages}
        activeLang={activeLang}
        onChange={activeLangField.input.onChange}
      />
    );
  };

  renderLanguageSwitcherField = () => (
    <Fields
      names={['languages', 'activeLang']}
      component={this.renderLanguageSwitcher}
    />
  );

  renderPageTitle = fields => {
    const { formBlocked, published, intl: { formatMessage } } = this.props;
    const activeLang = this.getActiveLanguage(fields);
    const disabled =
      formBlocked || published || _.isEmpty(fields.languages.input.value);
    return (
      <Field
        name={`title.${activeLang}`}
        component={renderInputText}
        placeholder={formatMessage(messages.pageTitleFieldPlaceholder)}
        icon={this.renderLanguageSwitcherField}
        disabled={disabled}
      />
    );
  };

  renderDescription = fields => {
    const { formBlocked, published } = this.props;
    const activeLang = this.getActiveLanguage(fields);
    const descPlaceholder = (
      <FormattedHTMLMessage {...messages.descriptionFieldPlaceholder} />
    );
    const disabled =
      formBlocked || published || _.isEmpty(fields.languages.input.value);

    return (
      <Field
        name={`description.${activeLang}`}
        component={renderTextarea}
        placeholder={descPlaceholder}
        icon={this.renderLanguageSwitcherField}
        minRows={8}
        disabled={disabled}
      />
    );
  };

  renderAlias = fields => {
    const { formBlocked, organiser, onAliasStatusChange } = this.props;
    const { alias: aliasField, published: publishedField } = fields;
    const published = _.get(publishedField, ['input', 'value']);
    const { input, meta } = aliasField;
    const invalid = (meta.touched || meta.dirty) && meta.invalid;
    const aliasSaved = _.every([
      !_.isEmpty(organiser.alias),
      input.value === organiser.alias,
    ]);
    return (
      <OrganiserAliasChecker
        {...input}
        published={published}
        aliasSaved={aliasSaved}
        invalid={invalid}
        disabled={formBlocked}
        onStatusChange={onAliasStatusChange}
      />
    );
  };

  renderEntityList = ({
    activeLang,
    languages,
    items,
    formName,
    addButtonIntl,
    disabled,
  }) => {
    const activeLangValue = this.getActiveLanguage({ activeLang, languages });
    return (
      <EntityList
        items={items}
        addButtonIntl={addButtonIntl}
        form={formName}
        onChangeActiveLang={activeLang.input.onChange}
        activeLang={activeLangValue}
        languages={languages.input.value}
        disabled={disabled}
        withInlineControls
      />
    );
  };

  renderTags = ({ input, ...restProps }) => {
    const checked = input.value || [];
    const onChange = input.onChange;
    return (
      <FormControl>
        <Alert styleName="tags-alert">
          <FormattedMessage {...messages.tagsDescription} />
        </Alert>
        <TagsCheckboxTreeWithDialog
          {...restProps}
          checked={checked}
          onChange={onChange}
          allowCreate={false}
          maxSelectedTags={3}
          showSelectboxValues
          showUnpublished
          disableChildrenTags
        />
      </FormControl>
    );
  };

  renderButtons = ({
    status: statusField,
    published: publishedField,
    languages: languagesField,
    activeLang: activeLangField,
  }) => {
    const {
      submitting,
      handleSubmit,
      onPublish,
      onUnpublish,
      onWithdrawFromReview,
      onSendToReview,
      onApproveAndPublish,
      onDisapprove,
      showWarningDialog,
      userIsAdmin,
    } = this.props;
    const status = statusField.input.value || ReviewStatusEnum.NULL.name;
    const published = publishedField.input.value;
    const statusEnum = ReviewStatusEnum.enumValueOf(status);
    const buttonsProps = {
      submitting,
      languages: languagesField.input.value,
      activeLang: this.getActiveLanguage({
        languages: languagesField,
        activeLang: activeLangField,
      }),
      onChangeActiveLang: activeLangField.input.onChange,
      userIsAdmin,
    };

    if (
      !published &&
      (statusEnum === ReviewStatusEnum.NULL ||
        statusEnum === ReviewStatusEnum.DISAPPROVED)
    ) {
      buttonsProps.onSaveDraft = handleSubmit;
      buttonsProps.onSendToReview = onSendToReview;
    } else if (statusEnum === ReviewStatusEnum.IN_REVIEW) {
      if (userIsAdmin) {
        buttonsProps.onSaveDraft = handleSubmit;
        buttonsProps.onApproveAndPublish = onApproveAndPublish;
        buttonsProps.onDisapprove = onDisapprove;
      } else {
        buttonsProps.onWithdrawFromReview = onWithdrawFromReview;
      }
    } else if (published && statusEnum === ReviewStatusEnum.APPROVED) {
      buttonsProps.onSaveDraft = handleSubmit;
      buttonsProps.onUnpublish = onUnpublish;
    } else if (!published && statusEnum === ReviewStatusEnum.APPROVED) {
      buttonsProps.onPublish = () => showWarningDialog(onPublish);
      buttonsProps.onSaveDraft = () => showWarningDialog();
    }

    return <EditOrganiserButtons {...buttonsProps} />;
  };

  renderFieldError = name => {
    return (
      <Field
        name={name}
        component={({ meta }) => {
          const { touched, submitFailed, invalid, error } = meta;
          return (touched || submitFailed) && invalid && error ? (
            <FieldError>{error}</FieldError>
          ) : null;
        }}
      />
    );
  };

  render() {
    const {
      holidayBreaks,
      priceCategories,
      contacts,
      paymentOptions,
      formBlocked,
      organiser,
      submitting,
      published,
      onUnpublish,
    } = this.props;

    const orgFollowersAndRating = {
      followers: _.toString(_.get(organiser, 'followers', []).length),
      rating: _.toString(_.get(organiser, 'rating', 0)),
      votesCount: _.toString(_.get(organiser, 'votesCount', 0)),
    };

    const sections = [
      {
        name: 'general',
        titleIntl: messages.generalBlockTitle,
      },
      {
        name: 'events',
        titleIntl: messages.eventsBlockTitle,
      },
      {
        name: 'contacts',
        titleIntl: messages.contactsBlockTitle,
      },
      {
        name: 'followers',
        titleIntl: messages.followersBlockTitle,
      },
    ];

    const organiserProfileLink = _.isEmpty(organiser.alias)
      ? `/organiser/${organiser.id}`
      : `/${organiser.alias}`;

    return (
      <div>
        <AnchorMenu
          container={this}
          sections={sections}
          wrapperMargin="-13px 0 12px"
        />

        <ReactScrollElement name="general">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading(messages.generalBlockTitle)}
            hasNestedCollapse
            defaultIsOpened
          >
            <Collapse isOpened={published} styleName="event-published-alert">
              <BlockedIfPublishedAlert
                onUnpublish={onUnpublish}
                page="editOrganiser"
              />
            </Collapse>

            <FormControl
              labelIntlMessage={messages.activityFieldLabel}
              doubleOffset
              withStar
              labelFontWeight="normal"
            >
              <Field
                name="activityTypes"
                component={EnumOptionsField}
                enumCls={OrganiserActivityTypeEnum}
                disabled={formBlocked}
              />
            </FormControl>

            <FormControl
              labelIntlMessage={messages.pageLinkFieldLabel}
              doubleOffset
              withStar
            >
              <Fields
                names={['alias', 'published']}
                component={this.renderAlias}
                validate={slug}
                disabled={formBlocked}
              />

              {this.renderFieldError('alias')}
            </FormControl>

            <FormControl doubleOffset>
              <p>
                <FormattedMessage {...messages.languagesFieldCaption} />
              </p>
              <LanguagesSelectField
                name="languages"
                disabled={formBlocked || published}
              />

              {this.renderFieldError('languages')}
            </FormControl>

            <FormControl
              labelIntlMessage={messages.pageTitleFieldLabel}
              doubleOffset
              withStar
            >
              <Fields
                names={['activeLang', 'title', 'languages']}
                component={this.renderPageTitle}
                formBlocked={formBlocked || published}
              />

              {this.renderFieldError('title')}
            </FormControl>

            <FormControl
              labelIntlMessage={messages.descriptionFieldLabel}
              doubleOffset
              withStar
            >
              <Fields
                names={['activeLang', 'description', 'languages']}
                component={this.renderDescription}
                formBlocked={formBlocked || published}
              />

              {this.renderFieldError('description')}
            </FormControl>

            <FormControl
              labelIntlMessage={messages.tagsFieldLabel}
              doubleOffset
            >
              <Field
                name="tags"
                type="select-multiple"
                component={this.renderTags}
                disabled={formBlocked || published}
              />
              <Field name="tags" component={renderFieldError} />
            </FormControl>

            <FormControl
              labelIntlMessage={messages.imagesFieldLabel}
              tooltip={{
                place: 'top',
                type: 'light',
                theme: 'field-balloon',
                content: (
                  <FormattedHTMLMessage {...messages.imagesFieldLabelTooltip} />
                ),
              }}
              doubleOffset
              withStar
            >
              <Fields
                names={['images', 'coverMediaId']}
                component={this.renderImagesAndCoverId}
                formBlocked={formBlocked || published}
              />
              {this.renderFieldError('images')}
            </FormControl>

            <FormControl
              labelIntlMessage={phrases.videoLinks}
              renderAfterLabel={() => videoIcons}
            >
              <VideoUrlsInputsList disabled={formBlocked} />
            </FormControl>

            <div style={{ paddingBottom: 8 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="events">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading(messages.eventsBlockTitle)}
            hasNestedCollapse
            defaultIsOpened
          >
            <div styleName="add-event-section">
              <div styleName="add-event-section__btn-col">
                <Link
                  to={`/add-event?organiser=${organiser.id}`}
                  styleName="add-event-btn"
                  buttonStyle="success"
                  target="_blank"
                >
                  <FormattedMessage {...actionsMessages.addEvent} />
                </Link>
              </div>

              <div styleName="add-event-section__links">
                <div styleName="add-event-section__link">
                  <Icon
                    color="green"
                    name="list"
                    source="local"
                    fontSize="11px"
                    className={styles['add-event-section__link__icon']}
                  />
                  <a href={`/my-events/${organiser.id}`} target="_blank">
                    <FormattedMessage {...messages.allMyEventsLink} />
                  </a>
                </div>
                <div styleName="add-event-section__link">
                  {organiser.published && (
                    <div>
                      <Icon
                        color="green"
                        name="globe"
                        source="local"
                        fontSize="20px"
                        className={styles['add-event-section__link__icon']}
                      />
                      <a href={organiserProfileLink} target="_blank">
                        <FormattedMessage {...messages.publicPageLink} />
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div styleName="add-event-section__caption">
                <p>
                  <FormattedMessage
                    {...messages.addEventCaption}
                    values={{
                      publicPageLink: organiser.published ? (
                        <a href={organiserProfileLink} target="_blank">
                          <FormattedMessage
                            {...messages.addEventCaptionPublicPageLink}
                          />
                        </a>
                      ) : (
                        <FormattedMessage
                          {...messages.addEventCaptionPublicPageLink}
                        />
                      ),
                      examplesLink: (
                        <a href="/demo-profiles" target="_blank">
                          <FormattedMessage
                            {...messages.addEventCaptionExamplesLink}
                          />
                        </a>
                      ),
                    }}
                  />
                </p>
                <p>
                  <FormattedMessage {...messages.addEventCaptionPart2} />
                </p>
              </div>
            </div>

            <Row>
              <Col xs={12} sm={4}>
                <FormControl
                  labelIntlMessage={phrases.priceCategories}
                  labelDoubleOffset
                >
                  <Fields
                    names={['languages', 'activeLang']}
                    component={this.renderEntityList}
                    items={priceCategories}
                    addButtonIntl={actionsMessages.addCategory}
                    formName="priceCategory"
                  />
                </FormControl>
              </Col>

              <Col xs={12} sm={4}>
                <FormControl
                  labelIntlMessage={phrases.paymentOptions}
                  labelDoubleOffset
                >
                  <Fields
                    names={['languages', 'activeLang']}
                    component={this.renderEntityList}
                    items={paymentOptions}
                    addButtonIntl={actionsMessages.addMethod}
                    formName="paymentOption"
                  />
                </FormControl>
              </Col>

              <Col xs={12} sm={4}>
                <FormControl
                  labelIntlMessage={phrases.holidayBreaks}
                  labelDoubleOffset
                >
                  <Fields
                    names={['languages', 'activeLang']}
                    component={this.renderEntityList}
                    items={holidayBreaks}
                    addButtonIntl={actionsMessages.addHoliday}
                    formName="holidayBreak"
                  />
                </FormControl>
              </Col>
            </Row>

            <div style={{ paddingBottom: 8 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="contacts">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading(messages.contactsBlockTitle)}
            hasNestedCollapse
            defaultIsOpened
          >
            <FormControl
              labelIntlMessage={messages.urlsFieldLabel}
              doubleOffset
            >
              <UrlsInputsList />
            </FormControl>

            <FormControl
              labelIntlMessage={words.contacts}
              labelDoubleOffset
              withStar
            >
              <EntityList
                items={contacts}
                addButtonIntl={actionsMessages.addContact}
                form="contact"
              />
              {this.renderFieldError('contacts')}
            </FormControl>

            <div style={{ paddingBottom: 8 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <ReactScrollElement name="followers">
          <Collapse.Uncontrolled
            heading={this.renderSectionHeading(messages.followersBlockTitle)}
            hasNestedCollapse
            defaultIsOpened
          >
            <p>
              <FormattedMessage
                {...messages.followersAndRatingInfo}
                values={orgFollowersAndRating}
              />
            </p>

            {process.env.SHOW_NOTIFY_LINK ? (
              <Link
                to={`/organiser-notifications/${organiser.id}`}
                styleName="notify-link"
                target="_blank"
              >
                <Icon name="ring" color="inherit" fontSize="16px" />

                <FormattedMessage {...messages.notifyMyFollowersAboutEvents} />
              </Link>
            ) : (
              <span styleName="notify-link notify-link--disabled">
                <Icon name="ring" color="inherit" fontSize="16px" />

                <FormattedMessage {...messages.notifyMyFollowersAboutEvents} />
              </span>
            )}

            <div style={{ paddingBottom: 8 }} />
          </Collapse.Uncontrolled>
        </ReactScrollElement>

        <Fields
          names={['status', 'published', 'languages', 'activeLang']}
          component={this.renderButtons}
          submitting={submitting}
        />
      </div>
    );
  }
}

EditOrganiserForm.propTypes = propTypes;
EditOrganiserForm.defaultProps = defaultProps;

export default reduxForm({
  form: 'editOrganiser',
  keepDirtyOnReinitialize: true,
  destroyOnUnmount: true,
  enableReinitialize: true,
  forceUnregisterOnUnmount: false,
})(injectIntl(EditOrganiserForm));
