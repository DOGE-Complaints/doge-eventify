/**
 * UrlAvailabilityChecker
 */

import PropTypes from 'prop-types';

import React from 'react';
import { FormattedMessage } from 'react-intl';
import cx from 'classnames';
import shortId from 'shortid';
import _ from 'lodash';

import Link from 'containers/Link';
import Button from 'components/Button';
import InputText from 'components/InputText';
import Spinner from 'core/components/Spinner';
import Icon from 'components/Icon';
import { actionsMessages } from 'commonMessages';
import './styles.scss';

export const STATUS = {
  NORMAL: 1,
  VALID: 2,
  INVALID: 3,
  SAVED: 4,
  ATTACHED: 5,
  PENDING: 6,
};

const propTypes = {
  onCheck: PropTypes.func.isRequired,

  status: PropTypes.oneOf(Object.values(STATUS)),
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func,
  host: PropTypes.string,
  value: PropTypes.string,
  invalid: PropTypes.bool,
  disabled: PropTypes.bool,
  descriptionMsg: PropTypes.object,
};

const defaultProps = {
  status: STATUS.NORMAL,
  host: 'https://evt.life/',
  onChange: _.noop,
  onBlur: _.noop,
  onFocus: _.noop,
  value: '',
  invalid: false,
  disabled: false,
  descriptionMsg: null,
};

class UrlAvailabilityChecker extends React.PureComponent {
  constructor(props) {
    super(props);

    this.fieldName = shortId.generate();
  }

  handleInputChange = e => {
    const value = e.target.value;
    this.props.onChange(value);
  };

  handleCheck = () => {
    const { onCheck, value } = this.props;
    return onCheck(value);
  };

  renderAttachedStatus() {
    const { value } = this.props;
    const url = `/${value}`;
    return (
      <span styleName="status">
        <Icon name="daw-circle-outline" fontSize="24px" color="green" />
        <span styleName="status__text">
          <Link to={url} target="_blank">
            <FormattedMessage {...actionsMessages.goToProfile} />
          </Link>
        </span>
      </span>
    );
  }

  render() {
    const {
      host,
      value,
      invalid,
      onBlur,
      onFocus,
      disabled,
      status,
      descriptionMsg,
    } = this.props;

    const showButton = _.some([status === STATUS.NORMAL]);

    const showLoader = _.some([status === STATUS.PENDING]);

    const inputStyleName = cx('input', {
      'input--valid': status === STATUS.VALID,
      'input--invalid': status === STATUS.INVALID,
    });

    let inputIcon = null;
    if (status === STATUS.VALID) {
      inputIcon = <Icon name="input-daw" fontSize="16px" color="green" />;
    }
    if (status === STATUS.INVALID) {
      inputIcon = <Icon name="cross-bold" fontSize="14px" color="red" />;
    }

    return (
      <div>
        <div styleName="container">
          <div styleName="host">{host}</div>

          <div styleName={inputStyleName}>
            <InputText
              name={this.fieldName}
              onChange={this.handleInputChange}
              onFocus={onFocus}
              onBlur={onBlur}
              value={value}
              invalid={invalid}
              disabled={disabled}
              icon={inputIcon}
            />
          </div>

          <div>
            {showButton && (
              <Button
                type="success"
                onClick={this.handleCheck}
                styleName="button"
                disabled={disabled}
              >
                <FormattedMessage {...actionsMessages.checkAvialability} />
              </Button>
            )}

            {showLoader && (
              <div styleName="spinner">
                <Spinner theme="dots" />
              </div>
            )}

            {status === STATUS.ATTACHED && this.renderAttachedStatus()}
          </div>
        </div>

        {_.isObject(descriptionMsg) && (
          <div styleName="description">
            <FormattedMessage {...descriptionMsg} />
          </div>
        )}
      </div>
    );
  }
}

UrlAvailabilityChecker.propTypes = propTypes;
UrlAvailabilityChecker.defaultProps = defaultProps;

export default UrlAvailabilityChecker;
