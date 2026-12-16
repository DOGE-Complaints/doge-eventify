import PropTypes from 'prop-types';
import React from 'react';
import { noop } from 'lodash';
import Icon from 'components/Icon';
import styles from './styles.scss';

function RulesOverlay({ style, children, arrowOffsetLeft, onHide }) {
  const arrowStyle = {
    left: arrowOffsetLeft,
  };
  return (
    <div styleName="rules-overlay" style={style}>
      <div styleName="rules-overlay__arrow" style={arrowStyle} />
      <div styleName="rules-overlay__inner">
        <Icon
          name="cross"
          fontSize="15px"
          color="inherit"
          containerClassName={styles['rules-overlay__close']}
          onClick={onHide}
          button
        />
        {children}
      </div>
    </div>
  );
}

RulesOverlay.propTypes = {
  children: PropTypes.node.isRequired,

  style: PropTypes.object,
  arrowOffsetLeft: PropTypes.string,
  onHide: PropTypes.func,
};
RulesOverlay.defaultProps = {
  style: null,
  arrowOffsetLeft: null,
  onHide: noop,
};

export default RulesOverlay;
