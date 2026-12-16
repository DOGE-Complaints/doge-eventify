/**
 * EditOrganiserButtons
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage, FormattedHTMLMessage } from 'react-intl';
import { Overlay } from 'react-overlays';
import cx from 'classnames';
import { compose } from 'recompose';

import { actionsMessages } from 'commonMessages';
import withBodyOverflowObserver from 'components/withBodyOverflowObserver';
import SwitchLanguageBadge from 'components/SwitchLanguageBadge';
import { Grid } from 'components/Grid';
import Button from 'components/Button';
import Icon from 'components/Icon';
import addEventStickyButtonsMessages from 'components/AddEventStickyButtons/messages';
import RulesOverlay from 'components/AddEventStickyButtons/RulesOverlay';
import messages from './messages';
import styles from './styles.scss';

class EditOrganiserButtons extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showRules: false,
    };
  }

  toggleRules = () => {
    this.setState({
      showRules: !this.state.showRules,
    });
  };

  hideRules = () => {
    this.setState({
      showRules: false,
    });
  };

  refRulesToggler = rulesToggler => {
    this.rulesToggler = rulesToggler;
  };

  render() {
    const {
      onSaveDraft,
      onSendToReview,
      onPublish,
      onUnpublish,
      onWithdrawFromReview,
      onApproveAndPublish,
      onDisapprove,
      languages,
      activeLang,
      onChangeActiveLang,
      submitting,
      userIsAdmin,
      bodyPaddingRight,
    } = this.props;

    const style = { paddingRight: bodyPaddingRight };

    const togglerArrowStyleNames = cx(styles['rules-toggler-arrow'], {
      [styles['rules-toggler-arrow--rotate']]: this.state.showRules,
    });

    const saveMsg = userIsAdmin
      ? actionsMessages.saveText
      : addEventStickyButtonsMessages.saveDraft;

    return (
      <div styleName="container" style={style}>
        <Grid>
          <div styleName="container_inner">
            <div styleName="buttons">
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

              {onSendToReview && (
                <Button
                  type="success"
                  onClick={onSendToReview}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage
                    {...addEventStickyButtonsMessages.sendForReview}
                  />
                </Button>
              )}

              {onWithdrawFromReview && (
                <Button
                  type="success"
                  onClick={onWithdrawFromReview}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage
                    {...addEventStickyButtonsMessages.withdrawFromReview}
                  />
                </Button>
              )}

              {onPublish && (
                <Button
                  type="success"
                  onClick={onPublish}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage
                    {...addEventStickyButtonsMessages.publish}
                  />
                </Button>
              )}

              {onUnpublish && (
                <Button
                  type="success"
                  onClick={onUnpublish}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage
                    {...addEventStickyButtonsMessages.unpublish}
                  />
                </Button>
              )}

              {onApproveAndPublish && (
                <Button
                  type="success"
                  onClick={onApproveAndPublish}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage
                    {...addEventStickyButtonsMessages.approveAndPublish}
                  />
                </Button>
              )}

              {onDisapprove && (
                <Button
                  type="success"
                  onClick={onDisapprove}
                  styleName="button"
                  disabled={submitting}
                >
                  <FormattedMessage
                    {...addEventStickyButtonsMessages.disapprove}
                  />
                </Button>
              )}
            </div>

            <button
              type="button"
              styleName="rules-toggler"
              ref={this.refRulesToggler}
              onClick={this.toggleRules}
            >
              <FormattedMessage {...addEventStickyButtonsMessages.rules} />
              <Icon
                name="arrow-down"
                color="green"
                fontSize="11px"
                containerClassName={togglerArrowStyleNames}
              />
            </button>

            <div styleName="lang-switch">
              <SwitchLanguageBadge
                placement="top"
                availableLangs={languages}
                activeLang={activeLang}
                onChange={onChangeActiveLang}
              />
            </div>
          </div>
        </Grid>

        <Overlay
          show={this.state.showRules}
          onHide={this.hideRules}
          container={this}
          target={this.rulesToggler}
          placement="top"
          rootClose
          shouldUpdatePosition
        >
          <RulesOverlay onHide={this.hideRules}>
            <div styleName="rules">
              <div styleName="rules__title">
                <FormattedMessage
                  {...addEventStickyButtonsMessages.rulesBalloonTitle}
                />
              </div>
              <div styleName="rules__desc">
                <FormattedHTMLMessage {...messages.rulesBalloonDescription} />
              </div>
            </div>
          </RulesOverlay>
        </Overlay>
      </div>
    );
  }
}

EditOrganiserButtons.propTypes = {
  languages: PropTypes.array,
  activeLang: PropTypes.string,
  onChangeActiveLang: PropTypes.func,
  onSaveDraft: PropTypes.func,
  onSendToReview: PropTypes.func,
  onWithdrawFromReview: PropTypes.func,
  onPublish: PropTypes.func,
  onUnpublish: PropTypes.func,
  onApproveAndPublish: PropTypes.func,
  onDisapprove: PropTypes.func,
  submitting: PropTypes.bool,
  userIsAdmin: PropTypes.bool,
  bodyPaddingRight: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

EditOrganiserButtons.defaultProps = {
  languages: [],
  activeLang: '',
  onChangeActiveLang: () => {},
  onSaveDraft: null,
  onSendToReview: null,
  onWithdrawFromReview: null,
  onPublish: null,
  onUnpublish: null,
  onApproveAndPublish: null,
  onDisapprove: null,
  submitting: false,
  userIsAdmin: false,
  bodyPaddingRight: null,
};

export default compose(withBodyOverflowObserver)(EditOrganiserButtons);
