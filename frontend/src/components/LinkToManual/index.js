import PropTypes from 'prop-types';
import React from 'react';
import { injectIntl, intlShape } from 'react-intl';

import { messageShape } from 'core/evt-prop-types';
import './styles.scss';

function LinkToManual({ intl: { formatMessage }, messageWithUrl, className }) {
  const url = formatMessage(messageWithUrl);
  const href = /^https?:\/\//i.test(url) ? url : `http://${url}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      styleName="link"
      className={className}
    >
      <div styleName="circle">?</div>
    </a>
  );
}

LinkToManual.propTypes = {
  intl: intlShape.isRequired,
  messageWithUrl: messageShape.isRequired,

  className: PropTypes.string,
};

LinkToManual.defaultProps = {
  className: '',
};

export default injectIntl(LinkToManual);
