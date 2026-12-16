/**
 * InputPassword
 */

import PropTypes from 'prop-types';

import React from 'react';
import { every, noop } from 'lodash';
import blacklist from 'blacklist';
import CapsLockObserver from 'utils/capsLockObserver';
import { FormattedMessage } from 'react-intl';

import { words } from 'commonMessages';
import { messageShape } from 'core/evt-prop-types';
import InputText from 'components/InputText';
import Icon from 'components/Icon';
import './styles.scss';
import messages from './messages';

class InputPassword extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      showPassword: false,
      capsLockEnabled: false,
    };
  }

  componentDidMount() {
    if (this.props.showCapsLock) {
      this.capsLockObserver = new CapsLockObserver();
      this.observerKey = this.capsLockObserver.observe(this.onCapsLockChange);
    }
  }

  componentWillUnmount() {
    if (this.props.showCapsLock) {
      this.capsLockObserver.disconnect(this.observerKey);
      delete this.observerKey;
    }
  }

  onCapsLockChange = status => {
    this.setState({ capsLockEnabled: status });
  };

  toggleShowPassword = () => {
    this.setState({ showPassword: !this.state.showPassword });
  };

  renderInputIcons() {
    const { showCapsLock, active } = this.props;
    const { showPassword, capsLockEnabled } = this.state;
    const toggleText = showPassword ? (
      <FormattedMessage {...messages.passwordHide} />
    ) : (
      <FormattedMessage {...messages.passwordShow} />
    );
    const showCapsLockIcon = every(
      [showCapsLock, active, capsLockEnabled],
      Boolean,
    );

    return (
      <div styleName="controls">
        {showCapsLockIcon && <Icon name="capslock" styleName="capslock" />}
        <button
          styleName="toggle"
          onClick={this.toggleShowPassword}
          type="button"
        >
          {toggleText}
        </button>
      </div>
    );
  }

  render() {
    const showPassword = this.state.showPassword;
    const type = showPassword ? 'text' : 'password';
    const inputProps = blacklist(this.props, 'showCapsLock', 'active');

    return (
      <div styleName="wrapper">
        <InputText
          {...inputProps}
          type={type}
          inputRef={this.props.inputRef}
          icon={this.renderInputIcons()}
        />
      </div>
    );
  }
}

InputPassword.propTypes = {
  showCapsLock: PropTypes.bool,
  active: PropTypes.bool,
  inputRef: PropTypes.func,
  placeholderIntl: messageShape,
};

InputPassword.defaultProps = {
  showCapsLock: true,
  active: false,
  inputRef: noop,
  placeholderIntl: words.password,
};

export default InputPassword;
