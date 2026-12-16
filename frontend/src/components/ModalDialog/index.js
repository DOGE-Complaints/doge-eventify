/**
 * ModalDialog
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import { noop, isFunction } from 'lodash';

import Button from 'components/Button';
import Icon from 'components/Icon';
import { Row, Col } from 'components/Grid';
import { actionsMessages } from 'commonMessages';
import styles from './styles.scss';

const propTypes = {
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]).isRequired,
  hideModal: PropTypes.func,
  title: PropTypes.string,
  titleIntl: PropTypes.object,
  smallPaddigns: PropTypes.bool,
  withoutPaddings: PropTypes.bool,
  withButtons: PropTypes.bool,
  theme: PropTypes.oneOf(['default', 'light']),
  onSave: PropTypes.func,
  style: PropTypes.object,
  size: PropTypes.oneOf([
    'tiny',
    'small',
    'medium',
    'xmedium',
    'large',
    'mlarge',
    'xlarge',
    'wide',
  ]),
  className: PropTypes.string,
  disableButtons: PropTypes.bool,
  inOverlay: PropTypes.bool,
  withScrollbar: PropTypes.bool,
  titleCentred: PropTypes.bool,
  withoutInnerScrollbar: PropTypes.bool,
};

const defaultProps = {
  titleIntl: null,
  hideModal: noop,
  title: null,
  smallPaddigns: false,
  withoutPaddings: false,
  theme: 'default',
  withButtons: false,
  onSave: null,
  style: null,
  size: null,
  className: null,
  disableButtons: false,
  inOverlay: true,
  withScrollbar: true,
  titleCentred: false,
  withoutInnerScrollbar: false,
};

function ModalDialog(props) {
  const {
    hideModal,
    smallPaddigns,
    title,
    titleIntl,
    withButtons,
    onSave,
    size,
    style,
    withoutPaddings,
    theme,
    className,
    disableButtons,
    inOverlay,
    withScrollbar,
    titleCentred,
    withoutInnerScrollbar,
  } = props;
  const headerStyleName = cx('header', {
    'header--default': theme === 'default',
    'header--light': theme === 'light',
    'header--centred': titleCentred === true,
  });
  const dialogStyleName = cx('dialog', {
    'dialog--tiny': size === 'tiny',
    'dialog--small': size === 'small',
    'dialog--medium': size === 'medium',
    'dialog--xmedium': size === 'xmedium',
    'dialog--large': size === 'large',
    'dialog--mlarge': size === 'mlarge',
    'dialog--xlarge': size === 'xlarge',
    'dialog--wide': size === 'wide',
    'dialog--in-overlay': inOverlay,
    'dialog--with-scrollbar': withScrollbar,
    'dialog--without-inner-scrollbar': withoutInnerScrollbar,
  });
  const contentStyleName = cx('content', {
    'content--small-paddings': smallPaddigns,
    'content--without-paddings': withoutPaddings,
  });
  const children = isFunction(props.children)
    ? props.children({ hideModal })
    : props.children;
  const showHeader = title || titleIntl;

  return (
    <div styleName={dialogStyleName} className={className} style={style}>
      {showHeader && (
        <div styleName={headerStyleName}>
          {title || <FormattedMessage {...titleIntl} />}
          {inOverlay && (
            <Icon
              name={theme === 'default' ? 'cross-bold' : 'cross'}
              containerClassName={styles['close-icon-container']}
              styleName="close-icon"
              color="inherit"
              fontSize="inherit"
              onClick={hideModal}
              button
            />
          )}
        </div>
      )}

      <div styleName={contentStyleName}>
        {children}

        {withButtons && (
          <div styleName="content-footer">
            <Row end="xs">
              {onSave && (
                <Col auto>
                  <Button
                    type="success"
                    onClick={onSave}
                    disabled={disableButtons}
                    size="medium"
                  >
                    <FormattedMessage {...actionsMessages.saveText} />
                  </Button>
                </Col>
              )}

              <Col auto>
                <Button
                  type="info"
                  onClick={hideModal}
                  disabled={disableButtons}
                  size="medium"
                >
                  {onSave ? (
                    <FormattedMessage {...actionsMessages.cancelText} />
                  ) : (
                    <FormattedMessage {...actionsMessages.closeText} />
                  )}
                </Button>
              </Col>
            </Row>
          </div>
        )}
      </div>
    </div>
  );
}

ModalDialog.propTypes = propTypes;
ModalDialog.defaultProps = defaultProps;

export default ModalDialog;
