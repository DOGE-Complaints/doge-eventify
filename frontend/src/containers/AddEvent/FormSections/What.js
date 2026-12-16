/**
 * What
 */

import React from 'react';
import {
  injectIntl,
  intlShape,
  FormattedMessage,
  FormattedHTMLMessage,
} from 'react-intl';
import { Field, Fields } from 'redux-form';
import _ from 'lodash';

import { ReviewStatusEnum } from 'core/evt-enums';
import FormControl from 'components/FormControl';
import renderInputText from 'components/InputText/render';
import renderTextarea from 'components/Textarea/render';
import renderFieldError from 'components/FieldError/render';
import FieldError from 'components/FieldError';
import EventFormatOptionsField from 'components/EventFormatOptionsField';
import { UploadImagesField } from 'containers/UploadImagesContainer';
import { LangsSelect, ActiveLangSwitch } from 'containers/ContentEditLangs';
import cardTooltipSvg from 'components/ImagesCrop/card-tooltip.svg';
import detailsTooltipSvg from 'components/ImagesCrop/details-tooltip.svg';
import imagesCropMessages from 'components/ImagesCrop/messages';
import Collapse from 'components/Collapse';
import BlockedIfPublishedAlert from 'components/BlockedIfPublishedAlert';
import * as FormFields from '../Fields';
import noContactsImgSrc from '../images/no-contacts.svg';
import noDatesImgSrc from '../images/no-dates.svg';
import noLocationsImgSrc from '../images/no-locations.svg';
import noPaymentsImgSrc from '../images/no-payments.svg';
import messages from '../messages';

import '../styles.scss';

const propTypes = {
  intl: intlShape.isRequired,
};
const defaultProps = {};

const eventCoverCropProps = {
  pageName: 'addEvent',
  cropVariants: [
    {
      name: 'card',
      aspectX: 16,
      aspectY: 9,
      tooltipSrc: cardTooltipSvg,
      tooltipWidth: 218,
      tooltipHeight: 131,
      captionIntl: imagesCropMessages.cardCoverCaption,
      previewStyle: {
        flex: 0.76,
      },
    },
    {
      name: 'details',
      aspectX: 7,
      aspectY: 3,
      tooltipSrc: detailsTooltipSvg,
      tooltipWidth: 218,
      tooltipHeight: 131,
      captionIntl: imagesCropMessages.detailsCoverCaption,
    },
  ],
};

const descFieldTooltipChildren = (
  <div styleName="description-tooltip">
    <FormattedMessage {...messages.descriptionBalloonContentBeforeIcons} />
    <div styleName="description-icons">
      <div styleName="description-icons__row">
        <div styleName="description-icon">
          <FormattedMessage
            {...messages.descriptionBalloonContentIconOne}
            values={{
              noDatesIcon: (
                <span styleName="description-icon__img">
                  <img src={noDatesImgSrc} alt="" />
                </span>
              ),
            }}
          />
        </div>
        <div styleName="description-icon">
          <FormattedMessage
            {...messages.descriptionBalloonContentIconTwo}
            values={{
              noPaymentsIcon: (
                <span styleName="description-icon__img">
                  <img src={noPaymentsImgSrc} alt="" />
                </span>
              ),
            }}
          />
        </div>
      </div>
      <div styleName="description-icons__row">
        <div styleName="description-icon">
          <FormattedMessage
            {...messages.descriptionBalloonContentIconThree}
            values={{
              noLocationsIcon: (
                <span styleName="description-icon__img">
                  <img src={noLocationsImgSrc} alt="" />
                </span>
              ),
            }}
          />
        </div>
        <div styleName="description-icon">
          <FormattedMessage
            {...messages.descriptionBalloonContentIconFour}
            values={{
              noContactsIcon: (
                <span styleName="description-icon__img">
                  <img src={noContactsImgSrc} alt="" />
                </span>
              ),
            }}
          />
        </div>
      </div>
    </div>
    <FormattedHTMLMessage {...messages.descriptionBalloonContentAfterIcons} />
  </div>
);

class What extends React.PureComponent {
  renderImagesAndCoverId = ({ media, coverMediaId, readOnly }) => (
    <Field
      name="media"
      component={UploadImagesField}
      coverId={coverMediaId.input.value}
      onSetCover={coverMediaId.input.onChange}
      readOnly={readOnly}
      cropProps={eventCoverCropProps}
    />
  );

  render() {
    const { formatMessage } = this.props.intl;
    const activeLangSwitch = <ActiveLangSwitch />;
    const { blocked, eventStatus, onWithdrawFromReview } = this.props;
    const statusEnum = ReviewStatusEnum.of(eventStatus);
    const showBanner = _.some([
      statusEnum === ReviewStatusEnum.IN_REVIEW,
      statusEnum === ReviewStatusEnum.APPROVED,
    ]);

    return (
      <div>
        <Collapse isOpened={showBanner} styleName="event-published-alert">
          <BlockedIfPublishedAlert
            onWithdrawFromReview={onWithdrawFromReview}
            page="addEvent"
          />
        </Collapse>

        <FormControl
          labelIntlMessage={messages.eventTypeCheckboxLabel}
          withStar
          labelFontWeight="normal"
        >
          <Field
            name="formatId"
            type="text"
            component={EventFormatOptionsField}
          />
        </FormControl>

        <p>
          <FormattedMessage {...messages.eventContentLanguagesDesc} />
        </p>

        <FormControl
          labelIntlMessage={messages.eventContentLanguagesSelectLabel}
          withStar
        >
          <LangsSelect readOnly={blocked} />

          <Field
            name="contentLangs"
            component={({ meta }) => {
              const { touched, submitFailed, invalid, error } = meta;
              return (touched || submitFailed) && invalid && error ? (
                <FieldError>{error}</FieldError>
              ) : null;
            }}
          />
        </FormControl>

        <FormControl labelIntlMessage={messages.eventTitleLabel} withStar>
          <FormFields.MultiLanguageText
            name="title"
            placeholder={formatMessage(messages.eventTitlePlaceholder)}
            component={renderInputText}
            icon={activeLangSwitch}
            readOnly={blocked}
            tooltip={{
              placement: 'right',
              children: (
                <FormattedHTMLMessage {...messages.titleBalloonContent} />
              ),
            }}
          />
          <Field
            name="title"
            component={({ meta }) => {
              const { touched, submitFailed, invalid, error } = meta;
              return (touched || submitFailed) && invalid && error ? (
                <FieldError>{error}</FieldError>
              ) : null;
            }}
          />
        </FormControl>

        <FormControl labelIntlMessage={messages.eventDescriptionLabel} withStar>
          <FormFields.MultiLanguageText
            name="description"
            placeholder={formatMessage(messages.eventDescriptionPlaceholder)}
            minRows={8}
            component={renderTextarea}
            icon={activeLangSwitch}
            readOnly={blocked}
            tooltip={{
              placement: 'right',
              children: descFieldTooltipChildren,
            }}
          />
          <Field
            name="description"
            component={({ meta }) => {
              const { touched, submitFailed, invalid, error } = meta;
              return (touched || submitFailed) && invalid && error ? (
                <FieldError>{error}</FieldError>
              ) : null;
            }}
          />
        </FormControl>

        <FormControl labelIntlMessage={messages.tagsLabel} withStar>
          <FormFields.Tags
            name="tags"
            placeholder={formatMessage(messages.tagsSelectPlaceholder)}
            disabled={blocked}
          />

          <Field name="tags" component={renderFieldError} />
        </FormControl>

        <FormControl
          labelIntlMessage={messages.imagesLabel}
          tooltip={{
            place: 'top',
            type: 'light',
            theme: 'field-balloon',
            content: (
              <FormattedHTMLMessage {...messages.imagesBalloonContent} />
            ),
          }}
          withStar
        >
          <Fields
            names={['media', 'coverMediaId']}
            component={this.renderImagesAndCoverId}
            readOnly={blocked}
          />
          <Field name="media" component={renderFieldError} />
        </FormControl>
      </div>
    );
  }
}

What.propTypes = propTypes;
What.defaultProps = defaultProps;

export default injectIntl(What);
