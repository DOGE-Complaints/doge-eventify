/**
 * LoadMoreButton
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';

import Spinner from 'core/components/Spinner';
import { actionsMessages } from 'commonMessages';
import './styles.scss';

const propTypes = {
  onClick: PropTypes.func.isRequired,

  children: PropTypes.node,
  isLoading: PropTypes.bool,
  style: PropTypes.object,
};

const defaultProps = {
  children: <FormattedMessage {...actionsMessages.loadMore} />,
  isLoading: false,
  style: null,
};

function LoadMoreButton({ children, onClick, isLoading, style }) {
  const handleClick = e => {
    e.preventDefault();
    onClick(e);
  };
  const buttonStyleName = cx('button', {
    'button--hide': isLoading,
  });
  const spinnerStyleName = cx('spinner', {
    'spinner--show': isLoading,
  });
  return (
    <div styleName="container" style={style}>
      <button type="button" styleName={buttonStyleName} onClick={handleClick}>
        {children}
      </button>
      <div styleName={spinnerStyleName}>
        <Spinner theme="dots" />
      </div>
    </div>
  );
}

LoadMoreButton.propTypes = propTypes;
LoadMoreButton.defaultProps = defaultProps;

export default LoadMoreButton;
