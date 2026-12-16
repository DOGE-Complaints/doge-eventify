/**
 * AddEventStickyButtons
 */

import PropTypes from 'prop-types';

import React from 'react';
import { injectIntl, intlShape, FormattedMessage } from 'react-intl';
import { compose } from 'recompose';
import _ from 'lodash';

import { actionsMessages, words, states } from 'commonMessages';
import { ReviewStatusEnum } from 'core/evt-enums';
import { ActiveLangSwitch } from 'containers/ContentEditLangs';
import { Grid } from 'components/Grid';
import Button from 'components/Button';
import Icon from 'components/Icon';
import Tooltip from 'components/Tooltip';
import withBodyOverflowObserver from 'components/withBodyOverflowObserver';
import messages from './messages';
import './styles.scss';

class AddEventStickyButtons extends React.PureComponent {
  renderPublishTooltip() {
    return (
      <div styleName="tooltip">
        <FormattedMessage {...messages.publishTooltip} />
      </div>
    );
  }

  renderStatus() {
    const { status, published } = this.props;
    const statusEnum = ReviewStatusEnum.of(status);
    let statusMsg;

    if (published && statusEnum !== ReviewStatusEnum.IN_REVIEW) {
      statusMsg = states.published;
    } else {
      statusMsg = statusEnum.translate;
    }

    return (
      <span styleName="status">
        <FormattedMessage {...statusMsg} />
      </span>
    );
  }

  renderManualLink() {
    const { intl: { formatMessage } } = this.props;
    const href = formatMessage(messages.manualLink);
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        styleName="rules-toggler"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
        >
          <g fill="none" fillRule="evenodd">
            <path
              stroke="#169688"
              strokeWidth="2"
              d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11z"
            />
            <path
              fill="#169688"
              d="M10.91 15.273h2.18v2.182h-2.18zM8.253 9.485c0-.6.09-1.145.27-1.636.18-.49.442-.91.785-1.26.344-.349.758-.619 1.244-.81a4.416 4.416 0 0 1 1.628-.286 4.3 4.3 0 0 1 1.4.22c.43.148.806.36 1.128.639.322.278.576.624.761 1.039.186.414.278.884.278 1.407 0 .382-.04.712-.122.99-.082.278-.191.518-.328.72a2.966 2.966 0 0 1-.466.54c-.175.158-.35.314-.524.467-.207.174-.398.343-.572.507a2.946 2.946 0 0 0-.459.548c-.13.202-.231.44-.302.712-.071.273-.107.605-.107.998H11.1c0-.48.025-.886.074-1.22.049-.332.128-.624.237-.875.109-.25.243-.471.4-.662.159-.191.347-.38.565-.565.175-.153.341-.294.5-.425.158-.131.3-.276.425-.434.125-.158.224-.335.294-.532.071-.196.107-.43.107-.703 0-.328-.057-.609-.172-.843a1.75 1.75 0 0 0-.417-.565 1.623 1.623 0 0 0-.524-.31 1.502 1.502 0 0 0-.49-.099c-.677 0-1.176.221-1.498.663-.322.442-.483 1.034-.483 1.775H8.253z"
            />
          </g>
        </svg>
      </a>
    );
  }

  render() {
    const {
      onPreview,
      onSaveDraft,
      onSendToReview,
      onPublish,
      onUnpublish,
      onWithdrawFromReview,
      onApprove,
      onDisapprove,
      submitting,
      bodyPaddingRight,
      published,
    } = this.props;

    const style = { paddingRight: bodyPaddingRight };
    const saveMsg = published ? actionsMessages.saveText : messages.saveDraft;

    return (
      <div styleName="container" style={style}>
        <Grid>
          <div styleName="container_inner">
            <div styleName="buttons">
              {onPreview && (
                <Button
                  type="info"
                  onClick={onPreview}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage {...words.preview} />
                </Button>
              )}

              {onSaveDraft && (
                <Button
                  type="success"
                  onClick={onSaveDraft}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage {...saveMsg} />
                </Button>
              )}

              {onPublish && (
                <Tooltip
                  getTooltipContainer={_.identity}
                  overlay={this.renderPublishTooltip()}
                  size="small"
                  type="dark"
                  showTooltip
                >
                  <span styleName="button-wrap">
                    <Button
                      type="success"
                      onClick={onPublish}
                      styleName="button"
                      disabled={submitting}
                    >
                      <FormattedMessage {...messages.publish} />
                    </Button>
                  </span>
                </Tooltip>
              )}

              {onUnpublish && (
                <Button
                  type="success"
                  onClick={onUnpublish}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage {...messages.unpublish} />
                </Button>
              )}

              {onSendToReview && (
                <Button
                  type="success"
                  onClick={onSendToReview}
                  styleName="button"
                  disabled={submitting}
                >
                  <Icon
                    name="globe"
                    color="inherit"
                    fontSize="20px"
                    styleName="button__icon"
                  />
                  <FormattedMessage {...messages.sendToGlobalSearch} />
                </Button>
              )}

              {onWithdrawFromReview && (
                <Button
                  type="success"
                  onClick={onWithdrawFromReview}
                  styleName="button"
                  disabled={submitting}
                >
                  <Icon
                    name="globe"
                    color="inherit"
                    fontSize="20px"
                    styleName="button__icon"
                  />
                  <FormattedMessage {...messages.withdrawFromGlobalSearch} />
                </Button>
              )}

              {onApprove && (
                <Button
                  type="success"
                  onClick={onApprove}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage {...messages.approve} />
                </Button>
              )}

              {onDisapprove && (
                <Button
                  type="success"
                  onClick={onDisapprove}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage {...messages.disapprove} />
                </Button>
              )}
            </div>

            {this.renderStatus()}

            {this.renderManualLink()}

            <div styleName="lang-switch">
              <ActiveLangSwitch placement="top" />
            </div>
          </div>
        </Grid>
      </div>
    );
  }
}

AddEventStickyButtons.propTypes = {
  intl: intlShape.isRequired,
  onPreview: PropTypes.func,
  onSaveDraft: PropTypes.func,
  onSendToReview: PropTypes.func,
  onWithdrawFromReview: PropTypes.func,
  onPublish: PropTypes.func,
  onUnpublish: PropTypes.func,
  onApprove: PropTypes.func,
  onDisapprove: PropTypes.func,
  submitting: PropTypes.bool,
  userIsAdmin: PropTypes.bool,
  bodyPaddingRight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  status: PropTypes.oneOf(ReviewStatusEnum.allNames),
  published: PropTypes.bool,
};

AddEventStickyButtons.defaultProps = {
  onPreview: null,
  onSaveDraft: null,
  onSendToReview: null,
  onWithdrawFromReview: null,
  onPublish: null,
  onUnpublish: null,
  onApprove: null,
  onDisapprove: null,
  submitting: false,
  userIsAdmin: false,
  bodyPaddingRight: null,
  status: ReviewStatusEnum.NULL.name,
  published: false,
};

export default compose(withBodyOverflowObserver, injectIntl)(
  AddEventStickyButtons,
);
