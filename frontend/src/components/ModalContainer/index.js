/**
 * ModalContainer
 */

import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  style: PropTypes.object,
  alignTop: PropTypes.bool,
};

const defaultProps = {
  className: '',
  style: null,
  alignTop: false,
};

function ModalContainer({ children, className, style, alignTop }) {
  const innerStyleName = cx('inner', {
    'inner--align-top': alignTop,
  });

  return (
    <div className={className} styleName="container" style={style}>
      <div styleName={innerStyleName}>{children}</div>
    </div>
  );
}

ModalContainer.propTypes = propTypes;
ModalContainer.defaultProps = defaultProps;

export default ModalContainer;
