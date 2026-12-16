/**
 *
 * AuthForms
 */

import React from 'react';
import PropTypes from 'prop-types';
import { FormattedMessage } from 'react-intl';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import _ from 'lodash';
import qs from 'qs';

import redirect from 'shared/redirect';
import { actions as modalActions } from 'containers/ModalProvider';
import { Tabs, TabList, Tab, TabPanel } from 'components/Tabs';
import {
  LoginForm,
  SignUpForm,
  ForgotPasswordForm,
  SignupSuccessModal,
  ResetPasswordSuccessModal,
  ResetPasswordRequestSuccessModal,
} from './components';
import messages from './messages';
import { tabs as tabsNames } from './constants';
import { makeSelectInitialTab } from './selectors';

const getTabIndexByName = name => {
  const index = _.findIndex(tabsNames, tab => tab === name);

  return index === -1 ? 0 : index;
};

const propTypes = {
  onCancel: PropTypes.func.isRequired,

  initialTab: PropTypes.string,
  signupEmail: PropTypes.string,
  signupCode: PropTypes.string,
  resetPasswordEmail: PropTypes.string,
  resetPasswordToken: PropTypes.string,
};

const defaultProps = {
  initialTab: tabsNames[0],
  signupEmail: null,
  signupCode: null,
  resetPasswordEmail: null,
  resetPasswordToken: null,
};

export class AuthForm extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      tabIndex: getTabIndexByName(props.initialTab),
    };
  }

  handleTabSelect = tabIndex => {
    this.setState(() => ({
      tabIndex,
    }));
  };

  handleLogin = () => {
    this.handleCancel();
  };

  handleSignup = () => {
    this.handleCancel();

    this.props.showModal({
      component: SignupSuccessModal,
    });
  };

  handleResetPassword = () => {
    this.handleCancel();

    this.props.showModal({
      component: ResetPasswordSuccessModal,
    });
  };

  handleResetPasswordRequest = () => {
    this.handleCancel();

    this.props.showModal({
      component: ResetPasswordRequestSuccessModal,
    });
  };

  handleCancel = () => {
    this.props.onCancel();
  };

  redirectAfterLogin() {
    if (process.browser) {
      const afterLoginUrl =
        qs.parse(window.location.search).afterLoginUrl || '/';
      redirect(afterLoginUrl);
    }
  }

  render() {
    const {
      signupEmail,
      signupCode,
      resetPasswordEmail,
      resetPasswordToken,
    } = this.props;
    const { tabIndex } = this.state;

    return (
      <Tabs onSelect={this.handleTabSelect} selectedIndex={tabIndex}>
        <TabList>
          <Tab>
            <FormattedMessage {...messages.loginTabTitle} />
          </Tab>
          <Tab>
            <FormattedMessage {...messages.signUpTabTitle} />
          </Tab>
          <Tab>
            <FormattedMessage {...messages.forgotPasswordTabTitle} />
          </Tab>
        </TabList>

        <TabPanel>
          <LoginForm onLogin={this.handleLogin} onCancel={this.handleCancel} />
        </TabPanel>
        <TabPanel>
          <SignUpForm
            onSignup={this.handleSignup}
            onCancel={this.handleCancel}
            email={signupEmail}
            confirmationCode={signupCode}
          />
        </TabPanel>
        <TabPanel>
          <ForgotPasswordForm
            onResetPassword={this.handleResetPassword}
            onResetRequest={this.handleResetPasswordRequest}
            onCancel={this.handleCancel}
            resetPasswordToken={resetPasswordToken}
            email={resetPasswordEmail}
          />
        </TabPanel>
      </Tabs>
    );
  }
}

AuthForm.propTypes = propTypes;
AuthForm.defaultProps = defaultProps;

const mapStateToProps = createStructuredSelector({
  initialTab: makeSelectInitialTab(),
});

const mapDispatchToProps = dispatch => ({
  showModal: props => dispatch(modalActions.showModal(props)),
});

export default connect(
  mapStateToProps,
  mapDispatchToProps,
  (stateProps, dispatchProps, ownProps) => {
    return Object.assign({}, ownProps, stateProps, dispatchProps, {
      initialTab: ownProps.initialTab || stateProps.initialTab,
    });
  },
)(AuthForm);
