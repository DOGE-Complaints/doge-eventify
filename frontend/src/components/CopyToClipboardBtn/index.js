/**
 *
 * CopyToClipboardBtn
 *
 */

import React from 'react';
import PropTypes from 'prop-types';
import CopyToClipboard from 'react-copy-to-clipboard';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  url: PropTypes.string,
  children: PropTypes.object,
  onCopy: PropTypes.func,
  hidden: PropTypes.bool,
};

const defaultProps = {
  url: '',
  children: {},
  onCopy: null,
  hidden: true,
};

function CopyToClipboardBtn({ url, children, onCopy, hidden, ...restProps }) {
  const containerStyleName = cx('container', {
    'container--hidden': hidden,
  });
  const buttonStyleName = cx('copy-btn', {
    'copy-btn--hidden': hidden,
  });

  return (
    <div styleName={containerStyleName}>
      {children}
      <CopyToClipboard text={url} onCopy={onCopy}>
        <button {...restProps} type="button" styleName={buttonStyleName}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="16"
            viewBox="0 0 14 16"
          >
            <g fill="none" fillRule="evenodd">
              <rect
                width="10"
                height="12"
                x=".5"
                y="3.5"
                stroke="currentColor"
                rx="2"
              />
              <rect width="11" height="1" x="3" fill="currentColor" rx=".5" />
              <rect width="1" height="12" x="13" fill="currentColor" rx=".5" />
            </g>
          </svg>
        </button>
      </CopyToClipboard>
    </div>
  );
}

CopyToClipboardBtn.propTypes = propTypes;
CopyToClipboardBtn.defaultProps = defaultProps;

export default CopyToClipboardBtn;
