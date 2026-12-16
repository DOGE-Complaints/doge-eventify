/**
 * Menu
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import _ from 'lodash';

import { messageShape } from 'core/evt-prop-types';
import { actionsMessages } from 'commonMessages';
import './styles.scss';

const propTypes = {
  noResultsIntl: messageShape,
  children: PropTypes.node,
  show: PropTypes.bool,
  style: PropTypes.object,
  target: PropTypes.object,
  storeRef: PropTypes.func,
  onApply: PropTypes.func,
  onClear: PropTypes.func,
  containerProps: PropTypes.object,
  alignBottom: PropTypes.bool,
};

const defaultProps = {
  noResultsIntl: null,
  children: null,
  show: false,
  style: null,
  target: null,
  storeRef: null,
  onApply: null,
  onClear: null,
  containerProps: null,
  alignBottom: false,
};

const alignBottomStyle = {
  position: 'absolute',
  top: '100%',
  left: 0,
  right: 0,
};

class Menu extends React.PureComponent {
  storeRef = menu => {
    const { containerProps, storeRef } = this.props;
    if (_.isObject(containerProps) && _.isFunction(containerProps.ref)) {
      containerProps.ref(menu);
    }

    if (_.isFunction(storeRef)) {
      storeRef(menu);
    }
  };

  render() {
    const {
      style,
      children,
      target,
      show,
      containerProps,
      onClear,
      onApply,
      alignBottom,
      noResultsIntl,
    } = this.props;
    const clearHandlerIsFunc = _.isFunction(onClear);
    const applyHandlerIsFunc = _.isFunction(onApply);
    const finalStyle = {
      minWidth: target ? target.offsetWidth : null,
      maxWidth: target ? target.offsetWidth * 2 : null,
      width: 'auto',
      ...(alignBottom ? alignBottomStyle : style),
    };
    const styleName = cx('menu-container', {
      'menu-container--show': show,
    });
    const showNoResultsMsg = _.isNil(children) && _.isObject(noResultsIntl);
    const shouldRenderMenu = !_.isNil(children) || showNoResultsMsg;

    return (
      <div
        {...containerProps}
        styleName={styleName}
        style={finalStyle}
        ref={this.storeRef}
      >
        {shouldRenderMenu && (
          <div styleName="menu">
            <div styleName="menu__suggestions">
              {showNoResultsMsg ? (
                <div styleName="suggestion">
                  <FormattedMessage {...noResultsIntl} />
                </div>
              ) : (
                children
              )}
            </div>

            {(clearHandlerIsFunc || applyHandlerIsFunc) && (
              <div styleName="menu__footer">
                {clearHandlerIsFunc && (
                  <button
                    styleName="button"
                    type="button"
                    onClick={onClear}
                    onMouseDown={onClear}
                  >
                    <FormattedMessage {...actionsMessages.clearText} />
                  </button>
                )}

                {applyHandlerIsFunc && (
                  <button
                    styleName="button"
                    type="button"
                    onClick={onApply}
                    onMouseDown={onApply}
                  >
                    <FormattedMessage {...actionsMessages.applyText} />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}

Menu.propTypes = propTypes;
Menu.defaultProps = defaultProps;

export default Menu;
