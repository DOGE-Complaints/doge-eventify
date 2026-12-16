/**
 *
 * ContactPageLink
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { FormattedMessage, injectIntl, intlShape } from 'react-intl';

import CopyToClipboardBtn from 'components/CopyToClipboardBtn';
import { UrlTypesEnum } from 'core/evt-enums';
import CleanUrl from 'components/CleanUrl';
import { addNotification } from 'core/notifications';
import SimpleTooltip from 'components/SimpleTooltip';
import messages from './messages';

const propTypes = {
  intl: intlShape.isRequired,
  notify: PropTypes.func.isRequired,

  className: PropTypes.string,
  url: PropTypes.string,
  title: PropTypes.string,
  type: PropTypes.oneOf(UrlTypesEnum.allNames),
  disabled: PropTypes.bool,
};

const defaultProps = {
  className: '',
  url: '',
  title: '',
  type: null,
  disabled: false,
};

class ContactPageLink extends React.PureComponent {
  handleCopyToClipboard = copiedText => {
    this.props.notify({
      status: 'success',
      message: (
        <FormattedMessage {...messages.valueCopied} values={{ copiedText }} />
      ),
      dismissible: true,
      dismissAfter: 6000,
    });
  };

  render() {
    const { className, url, title, type, disabled } = this.props;
    const copyToClipboardTooltip = this.props.intl.formatMessage(
      messages.copyToClipboard,
    );
    return (
      <div className={className}>
        <CopyToClipboardBtn
          url={url}
          onCopy={() => {
            this.handleCopyToClipboard(url);
          }}
          data-for="copyToClipboard"
          data-tip={copyToClipboardTooltip}
        >
          <CleanUrl url={url} title={title} type={type} disabled={disabled} />
        </CopyToClipboardBtn>
        <SimpleTooltip id="copyToClipboard" />
      </div>
    );
  }
}

ContactPageLink.propTypes = propTypes;
ContactPageLink.defaultProps = defaultProps;

function mapDispatchToProps(dispatch) {
  return {
    notify: notification => dispatch(addNotification(notification)),
  };
}

export default connect(null, mapDispatchToProps)(injectIntl(ContactPageLink));
