/**
 * UserEventsListItemModal
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';

import ReactTooltip from 'react-tooltip';
import CopyToClipboard from 'react-copy-to-clipboard';
import Button from 'components/Button';
import Icon from 'components/Icon';
import { actionsMessages, words } from 'commonMessages';
import { notificationsEvents } from 'core/notifications';
import messages from './messages';
import './styles.scss';

const propTypes = {
  links: PropTypes.arrayOf(PropTypes.object).isRequired,
  hideModal: PropTypes.func.isRequired,
  formatMessage: PropTypes.func.isRequired,
  showCaption: PropTypes.bool,
};

const defaultProps = {
  showCaption: true,
};

class UserEventsListItemModal extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      copyClicked: false,
    };
  }

  componentDidMount() {
    ReactTooltip.rebuild();
  }

  handleCopy = () => {
    notificationsEvents.addNotification({
      status: 'default',
      message: this.props.formatMessage(messages.successCopiedNotification),
    });
    this.setState({
      copyClicked: true,
    });
  };

  render() {
    const { hideModal, links, formatMessage, showCaption } = this.props;
    const copyToClipboardTooltip = this.state.copyClicked
      ? `${formatMessage(words.copied)}!`
      : formatMessage(actionsMessages.copyToClipboard);
    const openInNewTabTooltip = formatMessage(actionsMessages.openInNewTab);
    return (
      <div styleName="modal-links">
        <div styleName="modal-links__list">
          {links.map(({ relative, absolute }) => (
            <div styleName="modal-links__list__item" key={relative}>
              <a
                href={absolute}
                styleName="modal-links__list__item__link"
                target="_blank"
              >
                {absolute}
              </a>
              <div styleName="modal-links__list__item__actions">
                <span
                  styleName="modal-links__list__item__actions__wrap"
                  data-tip={copyToClipboardTooltip}
                  data-for="listitem-modal"
                  data-html
                >
                  <CopyToClipboard text={absolute} onCopy={this.handleCopy}>
                    <button
                      type="button"
                      styleName="modal-links__list__item__btn"
                    >
                      <Icon name="copy" color="inherit" fontSize="22px" />
                    </button>
                  </CopyToClipboard>
                </span>
                <span
                  styleName="modal-links__list__item__actions__wrap"
                  data-tip={openInNewTabTooltip}
                  data-for="listitem-modal"
                  data-html
                >
                  <a
                    href={absolute}
                    styleName="modal-links__list__item__btn"
                    target="_blank"
                  >
                    <Icon name="link" color="inherit" fontSize="18px" />
                  </a>
                </span>
              </div>
            </div>
          ))}
        </div>
        <div styleName="modal-links__footer">
          {showCaption && (
            <div styleName="modal-links__footer__caption">
              <FormattedMessage {...messages.linksModalCaption} />
            </div>
          )}
          <div styleName="modal-links__footer__btn">
            <Button type="success" onClick={hideModal} size="medium">
              <FormattedMessage {...actionsMessages.closeText} />
            </Button>
          </div>
        </div>
      </div>
    );
  }
}

UserEventsListItemModal.propTypes = propTypes;
UserEventsListItemModal.defaultProps = defaultProps;

export default UserEventsListItemModal;
