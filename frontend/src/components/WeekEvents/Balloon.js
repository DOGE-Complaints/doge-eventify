/**
 * WeekEventsBalloon
 */

import PropTypes from 'prop-types';

import React from 'react';
import onClickOutside from 'react-onclickoutside';
import cx from 'classnames';
import _ from 'lodash';

import Icon from 'components/Icon';
import './styles.scss';

const propTypes = {
  children: PropTypes.node.isRequired,

  style: PropTypes.object,
  placement: PropTypes.string,
  refElement: PropTypes.func,
  fixedWidth: PropTypes.bool,
  onClose: PropTypes.func,
  centered: PropTypes.bool,
  withCross: PropTypes.bool,
};

const defaultProps = {
  style: null,
  placement: 'top',
  refElement: null,
  fixedWidth: false,
  onClose: null,
  centered: false,
  withCross: false,
};

class WeekEventsBalloon extends React.PureComponent {
  handleClickOutside = () => {
    const { onClose } = this.props;
    if (!_.isNil(onClose)) onClose();
  };

  handleClose = e => {
    e.stopPropagation();

    const { onClose } = this.props;
    if (!_.isNil(onClose)) onClose();
  };

  render() {
    const {
      style,
      children,
      refElement,
      placement,
      fixedWidth,
      centered,
      withCross,
    } = this.props;
    const constainerStyleName = cx('balloon', {
      'balloon--bottom': placement === 'bottom',
      'balloon--centered': centered,
    });
    const innerStyleName = cx('balloon__inner', {
      'balloon__inner--fixed': fixedWidth,
    });

    return (
      <div ref={refElement} style={style} styleName={constainerStyleName}>
        <div styleName={innerStyleName}>
          {withCross && (
            <button
              styleName="balloon__cross-button"
              onClick={this.handleClose}
              type="button"
            >
              <div styleName="balloon__cross-button__circle">
                <Icon name="cross" color="gray" fontSize="14px" />
              </div>
            </button>
          )}
          {children}
        </div>
        {centered || (
          <div styleName="balloon__arrow-wrap">
            <div styleName="balloon__arrow" />
          </div>
        )}
      </div>
    );
  }
}

WeekEventsBalloon.propTypes = propTypes;
WeekEventsBalloon.defaultProps = defaultProps;

export default onClickOutside(WeekEventsBalloon);
